import { NextRequest, NextResponse } from "next/server";
import { generateProductAuditFix } from "@/lib/ai";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { SyncedProduct } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("synced_products")
    .select("*")
    .order("last_synced_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action: "sync_catalog" | "audit_all" | "approve_fix" | "create_product";
    productId?: string;
    product?: Partial<SyncedProduct>;
  };

  if (body.action === "sync_catalog") {
    const { data: task, error } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "sync_catalog",
        target_system: "website_admin",
        execution_mode: "browser",
        payload: { site_url: "https://kothakoli.com.bd/admin" },
        status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "website_sync",
      message: "Queued catalog sync task for kothakoli.com.bd/admin via Antigravity Browser Worker.",
      metadata: { task_id: task.id },
    });

    return NextResponse.json({ ok: true, task });
  }

  if (body.action === "audit_all") {
    const [{ data: products }, { data: modeSettings }] = await Promise.all([
      supabase.from("synced_products").select("*"),
      supabase
        .from("system_settings")
        .select("key,value")
        .in("key", ["global_mode", "module_website_sync_mode"]),
    ]);

    const isAuto = (modeSettings || []).some((m) => m.value === "auto");
    let flaggedCount = 0;
    let autoQueuedCount = 0;

    for (const p of (products || []) as SyncedProduct[]) {
      const issues: string[] = [];
      if (!p.description || p.description.trim().length < 40) {
        issues.push("Description under 40 characters");
      }
      if (!p.seo_title || !p.seo_title.trim()) {
        issues.push("Missing SEO title");
      }
      if (!p.seo_description || !p.seo_description.trim()) {
        issues.push("Missing SEO meta description");
      }
      if (!p.image_url) {
        issues.push("Missing product image URL");
      }
      if (p.price <= 0) {
        issues.push("Invalid price (<= 0)");
      }

      if (issues.length === 0) {
        await supabase
          .from("synced_products")
          .update({ audit_status: "healthy", audit_issues: [] })
          .eq("id", p.id);
        continue;
      }

      flaggedCount++;
      const fix = await generateProductAuditFix(p);

      if (isAuto) {
        await supabase
          .from("synced_products")
          .update({
            description: fix.description,
            seo_title: fix.seo_title,
            seo_description: fix.seo_description,
            audit_status: "fixed",
            audit_issues: [],
            suggested_fix: fix,
          })
          .eq("id", p.id);

        await supabase.from("automation_tasks").insert({
          task_type: "push_product_fix",
          target_system: "website_admin",
          execution_mode: "browser",
          payload: { product_id: p.id, external_id: p.external_id, title: p.title, fix },
          status: "pending",
        });
        autoQueuedCount++;
      } else {
        await supabase
          .from("synced_products")
          .update({
            audit_status: "warning",
            audit_issues: issues,
            suggested_fix: fix,
          })
          .eq("id", p.id);
      }
    }

    await supabase.from("activity_logs").insert({
      level: flaggedCount > 0 ? "warning" : "success",
      module: "website_sync",
      message: isAuto
        ? `Auto-Audit completed: ${flaggedCount} issue(s) healed and ${autoQueuedCount} push task(s) queued.`
        : `Audit completed: ${flaggedCount} product(s) flagged with AI suggested fixes awaiting approval.`,
      metadata: { flaggedCount, autoQueuedCount, isAuto },
    });

    return NextResponse.json({ ok: true, flaggedCount, autoQueuedCount, isAuto });
  }

  if (body.action === "approve_fix" && body.productId) {
    const { data: product } = await supabase
      .from("synced_products")
      .select("*")
      .eq("id", body.productId)
      .single();

    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    const fix = (product as SyncedProduct).suggested_fix || {};
    await supabase
      .from("synced_products")
      .update({
        description: fix.description || product.description,
        seo_title: fix.seo_title || product.seo_title,
        seo_description: fix.seo_description || product.seo_description,
        audit_status: "fixed",
        audit_issues: [],
      })
      .eq("id", product.id);

    const { data: task } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "push_product_fix",
        target_system: "website_admin",
        execution_mode: "browser",
        payload: {
          product_id: product.id,
          external_id: product.external_id,
          title: product.title,
          fix,
        },
        status: "pending",
      })
      .select()
      .single();

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "website_sync",
      message: `Approved fix for "${product.title}" and queued website admin push.`,
      metadata: { product_id: product.id, task_id: task?.id },
    });

    return NextResponse.json({ ok: true, task });
  }

  if (body.action === "create_product" && body.product) {
    const p = body.product;
    const slug =
      p.slug ||
      (p.title || "kothakoli-product")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const { data: created, error } = await supabase
      .from("synced_products")
      .insert({
        external_id: p.external_id || `KK-${Date.now().toString().slice(-5)}`,
        title: p.title || "New Kothakoli Product",
        slug,
        category: p.category || "Wall Frames",
        price: Number(p.price || 0),
        sale_price: p.sale_price ? Number(p.sale_price) : null,
        stock_status: p.stock_status || "in_stock",
        description: p.description || "",
        seo_title: p.seo_title || p.title || "",
        seo_description: p.seo_description || "",
        image_url: p.image_url || "",
        audit_status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("automation_tasks").insert({
      task_type: "create_product",
      target_system: "website_admin",
      execution_mode: "browser",
      payload: { product: created },
      status: "pending",
    });

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "website_sync",
      message: `Created "${created.title}" and queued publish to kothakoli.com.bd/admin.`,
      metadata: { product_id: created.id },
    });

    return NextResponse.json({ ok: true, product: created });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

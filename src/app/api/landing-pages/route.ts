import { NextRequest, NextResponse } from "next/server";
import { generateLandingPageContent } from "@/lib/ai";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { SyncedProduct } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("landing_pages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ landingPages: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action: "generate" | "publish";
    productIds?: string[];
    themeStyle?: string;
    campaignGoal?: string;
    landingPageId?: string;
  };

  if (body.action === "generate") {
    const ids = body.productIds || [];
    const { data: products } = ids.length
      ? await supabase.from("synced_products").select("*").in("id", ids)
      : await supabase.from("synced_products").select("*").limit(2);

    const generated = await generateLandingPageContent(
      (products || []) as SyncedProduct[],
      body.themeStyle || "modern-emerald",
      body.campaignGoal || "Maximize COD conversions for Kothakoli factory products"
    );

    const uniqueSlug = `${generated.slug}-${Date.now().toString().slice(-4)}`;

    const { data: created, error } = await supabase
      .from("landing_pages")
      .insert({
        title: generated.title,
        slug: uniqueSlug,
        theme_style: body.themeStyle || "modern-emerald",
        product_ids: (products || []).map((p) => p.id),
        blocks_html: generated.blocks_html,
        checkout_config: generated.checkout_config,
        seo_config: generated.seo_config,
        published_url: `https://kothakoli.com.bd/landing/${uniqueSlug}`,
        status: "draft",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "landing_studio",
      message: `Generated AI landing page "${created.title}" (/landing/${uniqueSlug}).`,
      metadata: { landing_page_id: created.id },
    });

    return NextResponse.json({ ok: true, landingPage: created });
  }

  if (body.action === "publish" && body.landingPageId) {
    const { data: page } = await supabase
      .from("landing_pages")
      .select("*")
      .eq("id", body.landingPageId)
      .single();

    if (!page) return NextResponse.json({ error: "Landing page not found" }, { status: 404 });

    await supabase
      .from("landing_pages")
      .update({ status: "queued" })
      .eq("id", page.id);

    const { data: task, error } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "publish_landing_page",
        target_system: "website_admin",
        execution_mode: "browser",
        payload: {
          landing_page_id: page.id,
          title: page.title,
          slug: page.slug,
          blocks_html: page.blocks_html,
          product_ids: page.product_ids,
          checkout_config: page.checkout_config,
          seo_config: page.seo_config,
        },
        status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "landing_studio",
      message: `Dispatched landing page "${page.title}" to Antigravity Browser Worker for kothakoli.com.bd publish.`,
      metadata: { task_id: task.id, slug: page.slug },
    });

    return NextResponse.json({ ok: true, task });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

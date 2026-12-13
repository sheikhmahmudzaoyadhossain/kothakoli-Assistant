import { NextRequest, NextResponse } from "next/server";
import { generateAdCampaignPlan } from "@/lib/ai";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { SyncedProduct } from "@/lib/types";

export const dynamic = "force-dynamic";

const STANDARD_EVENTS = [
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
] as const;

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action: "audit_pixel" | "build_campaign";
    targetUrl?: string;
    productId?: string;
    dailyBudgetUsd?: number;
  };

  if (body.action === "audit_pixel") {
    const url = body.targetUrl || "https://kothakoli.com.bd/";
    let pixelDetected = false;
    let htmlSnippet = "";
    const eventStatus: Record<string, boolean> = {};

    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Kothakoli-Pixel-Auditor/1.0" },
      });
      htmlSnippet = await res.text();
      pixelDetected =
        htmlSnippet.includes("fbevents.js") ||
        htmlSnippet.includes("fbq(") ||
        htmlSnippet.includes("connect.facebook.net");

      for (const evt of STANDARD_EVENTS) {
        eventStatus[evt] = htmlSnippet.includes(evt);
      }
    } catch {
      for (const evt of STANDARD_EVENTS) {
        eventStatus[evt] = false;
      }
    }

    const missingEvents = STANDARD_EVENTS.filter((e) => !eventStatus[e]);

    await supabase.from("automation_tasks").insert({
      task_type: "pixel_deep_inspect",
      target_system: "pixel_audit",
      execution_mode: "browser",
      payload: { url, events: STANDARD_EVENTS },
      status: "pending",
    });

    await supabase.from("activity_logs").insert({
      level: missingEvents.length === 0 ? "success" : "warning",
      module: "pixel_ads",
      message: `Pixel audit on ${url}: ${pixelDetected ? "Pixel script detected" : "Pixel script not found in static HTML"}; missing events: ${missingEvents.join(", ") || "None"}. Queued live browser verification.`,
      metadata: { url, pixelDetected, eventStatus },
    });

    return NextResponse.json({
      ok: true,
      url,
      pixelDetected,
      eventStatus,
      missingEvents,
    });
  }

  if (body.action === "build_campaign") {
    const { data: product } = body.productId
      ? await supabase.from("synced_products").select("*").eq("id", body.productId).single()
      : await supabase.from("synced_products").select("*").limit(1).single();

    if (!product) {
      return NextResponse.json({ error: "No product found for campaign" }, { status: 400 });
    }

    const plan = await generateAdCampaignPlan(
      product as SyncedProduct,
      Number(body.dailyBudgetUsd || 10)
    );

    const { data: task } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "create_paused_campaign",
        target_system: "meta_api",
        execution_mode: "browser",
        payload: plan,
        status: "pending",
      })
      .select()
      .single();

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "pixel_ads",
      message: `Generated Safe PAUSED Ad Campaign "${plan.campaign_name}" ($${plan.daily_budget_usd}/day) for manual review.`,
      metadata: { task_id: task?.id, status: "PAUSED" },
    });

    return NextResponse.json({ ok: true, plan, task });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

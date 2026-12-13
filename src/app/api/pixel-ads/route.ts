import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";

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
    action: "audit_pixel" | "save_guard";
    targetUrl?: string;
    guardSettings?: Record<string, boolean>;
  };

  if (body.action === "audit_pixel") {
    const url = body.targetUrl || "https://kothakoli.com.bd/";
    let pixelDetected = false;
    const pixelIds = new Set<string>();
    const eventStatus: Record<string, boolean> = {};

    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Kothakoli-Pixel-Auditor/1.0" },
      });
      const html = await res.text();
      pixelDetected =
        html.includes("fbevents.js") ||
        html.includes("fbq(") ||
        html.includes("connect.facebook.net");

      const matches = html.matchAll(/(?:fbq\(\s*['"]init['"]\s*,\s*['"]|fbevents\.js\?id=)(\d{8,20})/gi);
      for (const m of matches) {
        pixelIds.add(m[1]);
      }

      for (const evt of STANDARD_EVENTS) {
        eventStatus[evt] = html.includes(evt);
      }
    } catch {
      for (const evt of STANDARD_EVENTS) {
        eventStatus[evt] = false;
      }
    }

    const missingEvents = STANDARD_EVENTS.filter((e) => !eventStatus[e]);

    await supabase.from("activity_logs").insert({
      level: pixelDetected && missingEvents.length === 0 ? "success" : "warning",
      module: "pixel_guard",
      message: `Pixel check on ${url}: ${pixelDetected ? `Detected (${Array.from(pixelIds).join(", ") || "script active"})` : "Pixel script missing"}; missing events: ${missingEvents.join(", ") || "None"}.`,
      metadata: { url, pixelDetected, pixelIds: Array.from(pixelIds), eventStatus },
    });

    return NextResponse.json({
      ok: true,
      url,
      pixelDetected,
      pixelIds: Array.from(pixelIds),
      eventStatus,
      missingEvents,
    });
  }

  if (body.action === "save_guard" && body.guardSettings) {
    for (const [k, v] of Object.entries(body.guardSettings)) {
      await supabase.from("system_settings").upsert(
        {
          key: k,
          value: v ? "true" : "false",
          category: "traffic_guard",
          is_secret: false,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "pixel_guard",
      message: "Updated Fake Traffic & Anti-Bot Guard configuration in Supabase.",
      metadata: body.guardSettings,
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function extractMetaTag(html: string, pattern: RegExp): string {
  const match = html.match(pattern);
  return match?.[1]?.trim() || "";
}

function inspectLandingHtml(html: string, targetUrl: string) {
  const titleTag = extractMetaTag(html, /<title[^>]*>([^<]+)<\/title>/i);
  const ogTitle = extractMetaTag(
    html,
    /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i
  );
  const metaDesc = extractMetaTag(
    html,
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
  );
  const ogDesc = extractMetaTag(
    html,
    /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i
  );
  const ogImage = extractMetaTag(
    html,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
  );

  // Detect Meta Pixel IDs
  const pixelSet = new Set<string>();
  const fbqRegex = /fbq\(\s*['"]init['"]\s*,\s*['"](\d{8,20})['"]/gi;
  const fbeventsRegex = /(?:fbevents\.js\?id=|facebook\.com\/tr\?id=)(\d{8,20})/gi;
  let m: RegExpExecArray | null;
  while ((m = fbqRegex.exec(html)) !== null) pixelSet.add(m[1]);
  while ((m = fbeventsRegex.exec(html)) !== null) pixelSet.add(m[1]);

  // Detect standard Meta Pixel events
  const standardEvents = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"];
  const detectedEvents = standardEvents.filter((evt) => html.includes(evt));

  // Detect BDT prices
  const priceSet = new Set<string>();
  const priceRegex = /(?:৳|BDT|Tk\.?)\s*([\d,]{2,8})/gi;
  while ((m = priceRegex.exec(html)) !== null) {
    priceSet.add(`৳${m[1]}`);
    if (priceSet.size >= 8) break;
  }

  // Extract clean text preview
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const rawBody = bodyMatch?.[1] || html;
  const cleanText = rawBody
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1500);

  const parsedUrl = new URL(targetUrl);
  const slug =
    parsedUrl.pathname
      .replace(/^\/+|\/+$/g, "")
      .replace(/[^a-zA-Z0-9-]+/g, "-")
      .toLowerCase() || "kothakoli-home";

  return {
    title: ogTitle || titleTag || `Kothakoli Page (${slug})`,
    slug,
    metaDescription: ogDesc || metaDesc,
    ogImage,
    pixelIds: Array.from(pixelSet),
    detectedEvents,
    detectedPrices: Array.from(priceSet),
    contentPreview: cleanText,
  };
}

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
    action: "import_url" | "deep_inspect";
    url?: string;
    landingPageId?: string;
    queueAdminInspect?: boolean;
  };

  if (body.action === "import_url") {
    const rawUrl = (body.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ error: "Landing page URL is required" }, { status: 400 });
    }

    const normalizedUrl = rawUrl.startsWith("http")
      ? rawUrl
      : `https://kothakoli.com.bd/${rawUrl.replace(/^\/+/, "")}`;

    let html = "";
    let fetchError = "";
    try {
      const res = await fetch(normalizedUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        },
      });
      if (res.ok) {
        html = await res.text();
      } else {
        fetchError = `HTTP ${res.status}`;
      }
    } catch (err) {
      fetchError = err instanceof Error ? err.message : "Fetch failed";
    }

    const inspected = html
      ? inspectLandingHtml(html, normalizedUrl)
      : {
          title: `Imported Target (${normalizedUrl})`,
          slug:
            new URL(normalizedUrl).pathname
              .replace(/^\/+|\/+$/g, "")
              .replace(/[^a-zA-Z0-9-]+/g, "-")
              .toLowerCase() || `target-${Date.now().toString().slice(-4)}`,
          metaDescription: fetchError
            ? `Direct HTTP fetch returned ${fetchError}. Run Deep Admin Inspect via CDP browser.`
            : "",
          ogImage: "",
          pixelIds: [],
          detectedEvents: [],
          detectedPrices: [],
          contentPreview: "",
        };

    const previewHtml = `<div style="font-family:system-ui,sans-serif;padding:16px;line-height:1.6;">
  <h2 style="margin:0 0 8px;font-size:18px;">${inspected.title}</h2>
  <p style="margin:0 0 12px;color:#64748b;font-size:13px;">${inspected.metaDescription || "No meta description detected."}</p>
  <p style="font-size:13px;white-space:pre-wrap;">${inspected.contentPreview || "Content pending Deep Admin Browser inspection."}</p>
</div>`;

    const { data: saved, error } = await supabase
      .from("landing_pages")
      .upsert(
        {
          title: inspected.title,
          slug: inspected.slug,
          theme_style: "imported-target",
          product_ids: [],
          blocks_html: previewHtml,
          checkout_config: {
            detected_prices: inspected.detectedPrices,
            detected_pixel_ids: inspected.pixelIds,
            detected_events: inspected.detectedEvents,
            fetch_status: fetchError || "ok",
          },
          seo_config: {
            meta_title: inspected.title,
            meta_description: inspected.metaDescription,
            og_image: inspected.ogImage,
            source_url: normalizedUrl,
          },
          published_url: normalizedUrl,
          status: fetchError ? "draft" : "published",
        },
        { onConflict: "slug" }
      )
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Save discovered Pixel ID to system_settings if found
    if (inspected.pixelIds.length > 0) {
      await supabase.from("system_settings").upsert(
        {
          key: "meta_pixel_id",
          value: inspected.pixelIds[0],
          category: "meta",
          is_secret: false,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    if (body.queueAdminInspect || fetchError) {
      await supabase.from("automation_tasks").insert({
        task_type: "inspect_landing_url",
        target_system: "website_admin",
        execution_mode: "browser",
        payload: {
          landing_page_id: saved.id,
          url: normalizedUrl,
          slug: inspected.slug,
        },
        status: "pending",
      });
    }

    await supabase.from("activity_logs").insert({
      level: fetchError ? "warning" : "success",
      module: "landing_importer",
      message: `Imported landing page "${inspected.title}" (${normalizedUrl}). Pixels: ${inspected.pixelIds.join(", ") || "None detected"}.`,
      metadata: {
        landing_page_id: saved.id,
        pixelIds: inspected.pixelIds,
        detectedPrices: inspected.detectedPrices,
      },
    });

    return NextResponse.json({ ok: true, landingPage: saved, inspected });
  }

  if (body.action === "deep_inspect" && body.landingPageId) {
    const { data: page } = await supabase
      .from("landing_pages")
      .select("*")
      .eq("id", body.landingPageId)
      .single();

    if (!page) return NextResponse.json({ error: "Landing page not found" }, { status: 404 });

    const { data: task, error } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "inspect_landing_url",
        target_system: "website_admin",
        execution_mode: "browser",
        payload: {
          landing_page_id: page.id,
          url: page.published_url || `https://kothakoli.com.bd/landing/${page.slug}`,
          slug: page.slug,
        },
        status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "landing_importer",
      message: `Queued Deep Admin Browser inspection for "${page.title}".`,
      metadata: { task_id: task.id, url: page.published_url },
    });

    return NextResponse.json({ ok: true, task });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

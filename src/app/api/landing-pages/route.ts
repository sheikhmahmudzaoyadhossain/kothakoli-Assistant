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

  const pixelSet = new Set<string>();
  const fbqRegex = /fbq\(\s*['"]init['"]\s*,\s*['"](\d{8,20})['"]/gi;
  const fbeventsRegex = /(?:fbevents\.js\?id=|facebook\.com\/tr\?id=)(\d{8,20})/gi;
  let m: RegExpExecArray | null;
  while ((m = fbqRegex.exec(html)) !== null) pixelSet.add(m[1]);
  while ((m = fbeventsRegex.exec(html)) !== null) pixelSet.add(m[1]);

  const standardEvents = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"];
  const detectedEvents = standardEvents.filter((evt) => html.includes(evt));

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
    action: "import_url" | "delete";
    url?: string;
    landingPageId?: string;
  };

  if (body.action === "delete" && body.landingPageId) {
    const { error } = await supabase
      .from("landing_pages")
      .delete()
      .eq("id", body.landingPageId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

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
          "User-Agent": "Kothakoli-Assistant/1.0 (+https://kothakoli.com.bd)",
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
          title: `Kothakoli Page (${normalizedUrl})`,
          slug:
            new URL(normalizedUrl).pathname
              .replace(/^\/+|\/+$/g, "")
              .replace(/[^a-zA-Z0-9-]+/g, "-")
              .toLowerCase() || `page-${Date.now().toString().slice(-4)}`,
          metaDescription: fetchError ? `HTTP fetch returned ${fetchError}` : "",
          ogImage: "",
          pixelIds: [],
          detectedEvents: [],
        };

    const { data: saved, error } = await supabase
      .from("landing_pages")
      .upsert(
        {
          title: inspected.title,
          slug: inspected.slug,
          theme_style: "kothakoli-url",
          product_ids: [],
          blocks_html: "",
          checkout_config: {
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

    await supabase.from("activity_logs").insert({
      level: fetchError ? "warning" : "success",
      module: "landing_pages",
      message: `Saved landing page "${inspected.title}" (${normalizedUrl}). Pixels: ${inspected.pixelIds.join(", ") || "None detected"}.`,
      metadata: { landing_page_id: saved.id, pixelIds: inspected.pixelIds },
    });

    return NextResponse.json({ ok: true, landingPage: saved, inspected });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

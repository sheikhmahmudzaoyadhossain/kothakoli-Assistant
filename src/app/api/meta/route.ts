import { NextRequest, NextResponse } from "next/server";
import { generateLandingSocialPrep } from "@/lib/ai";
import { decryptSecret } from "@/lib/crypto";
import { getSupabaseAdminClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action: "generate_prep" | "publish_post";
    pageTitle?: string;
    targetUrl?: string;
    utmCampaign?: string;
    tone?: string;
    postId?: string;
  };

  if (body.action === "generate_prep") {
    const pageTitle = body.pageTitle || "Kothakoli Featured Collection";
    const targetUrl = body.targetUrl || "https://kothakoli.com.bd/";
    const utmCampaign = body.utmCampaign || "kothakoli_fb_campaign";

    const prep = await generateLandingSocialPrep({
      pageTitle,
      targetUrl,
      utmCampaign,
      tone: body.tone || "persuasive",
    });

    const { data: post, error } = await supabase
      .from("social_posts")
      .insert({
        caption: prep.caption,
        first_comment: prep.first_comment,
        media_url: prep.utmUrl,
        status: "draft",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "meta_prep",
      message: `Prepared Facebook post, UTM link & ad angles for "${pageTitle}".`,
      metadata: { post_id: post.id, utmUrl: prep.utmUrl },
    });

    return NextResponse.json({ ok: true, post, adAngles: prep.ad_angles, utmUrl: prep.utmUrl });
  }

  if (body.action === "publish_post" && body.postId) {
    const { data: post } = await supabase
      .from("social_posts")
      .select("*")
      .eq("id", body.postId)
      .single();
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const { data: settings } = await supabase
      .from("system_settings")
      .select("key,value")
      .in("key", ["meta_page_id", "meta_access_token"]);

    const map = new Map((settings || []).map((s) => [s.key, s.value]));
    const pageId = map.get("meta_page_id") || "";
    const encToken = map.get("meta_access_token") || "";
    const token = await decryptSecret(
      encToken,
      process.env.ENCRYPTION_SECRET || "kothakoli-assistant-vault-2026-secure-key"
    );

    if (!pageId || !token) {
      return NextResponse.json(
        { error: "Save Meta Page ID and Meta Graph Access Token in Settings first." },
        { status: 400 }
      );
    }

    const fbRes = await fetch(`https://graph.facebook.com/v21.0/${pageId}/feed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: post.caption, access_token: token }),
    });
    const fbJson = (await fbRes.json()) as { id?: string; error?: { message: string } };

    if (!fbRes.ok || !fbJson.id) {
      return NextResponse.json(
        { error: fbJson.error?.message || "Meta Graph API publish failed" },
        { status: 400 }
      );
    }

    if (post.first_comment) {
      await fetch(`https://graph.facebook.com/v21.0/${fbJson.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: post.first_comment, access_token: token }),
      });
    }

    await supabase
      .from("social_posts")
      .update({
        fb_post_id: fbJson.id,
        published_at: new Date().toISOString(),
        status: "published",
      })
      .eq("id", post.id);

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "meta_prep",
      message: `Published post ${fbJson.id} to KothakoliArtbd + First Comment via Meta Graph API.`,
      metadata: { fb_post_id: fbJson.id },
    });

    return NextResponse.json({ ok: true, fb_post_id: fbJson.id });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

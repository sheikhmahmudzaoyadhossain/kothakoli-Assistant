import { NextRequest, NextResponse } from "next/server";
import { generateInboxReply, generateSocialPost } from "@/lib/ai";
import { decryptSecret } from "@/lib/crypto";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { SyncedProduct } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action: "generate_post" | "publish_post" | "generate_reply" | "meta_studio_task";
    productId?: string;
    tone?: string;
    postId?: string;
    executionMode?: "api" | "browser";
    customerMessage?: string;
    studioTaskType?: string;
    scheduledAt?: string;
  };

  if (body.action === "generate_post") {
    const { data: product } = body.productId
      ? await supabase.from("synced_products").select("*").eq("id", body.productId).single()
      : await supabase.from("synced_products").select("*").limit(1).single();

    if (!product) {
      return NextResponse.json({ error: "No products available in catalog" }, { status: 400 });
    }

    const generated = await generateSocialPost(product as SyncedProduct, body.tone || "persuasive");
    const { data: post, error } = await supabase
      .from("social_posts")
      .insert({
        product_id: product.id,
        caption: generated.caption,
        first_comment: generated.first_comment,
        media_url: product.image_url || "",
        scheduled_at: body.scheduledAt || null,
        status: body.scheduledAt ? "scheduled" : "draft",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "success",
      module: "meta_suite",
      message: `Generated Bangla/English Facebook post + First Comment for "${product.title}".`,
      metadata: { post_id: post.id },
    });

    return NextResponse.json({ ok: true, post });
  }

  if (body.action === "publish_post" && body.postId) {
    const { data: post } = await supabase
      .from("social_posts")
      .select("*")
      .eq("id", body.postId)
      .single();
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    if (body.executionMode === "api") {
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

      if (pageId && token) {
        const fbRes = await fetch(`https://graph.facebook.com/v21.0/${pageId}/feed`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: post.caption,
            access_token: token,
          }),
        });
        const fbJson = (await fbRes.json()) as { id?: string; error?: { message: string } };
        if (fbRes.ok && fbJson.id) {
          // Inject first comment order link
          if (post.first_comment) {
            await fetch(`https://graph.facebook.com/v21.0/${fbJson.id}/comments`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: post.first_comment,
                access_token: token,
              }),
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
            module: "meta_suite",
            message: `Published post ${fbJson.id} to KothakoliArtbd via Meta Graph API + injected First Comment.`,
            metadata: { fb_post_id: fbJson.id },
          });

          return NextResponse.json({ ok: true, fb_post_id: fbJson.id });
        }
      }
    }

    // Fallback or explicit Antigravity Browser dispatch
    const { data: task } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "publish_social_post",
        target_system: "meta_suite",
        execution_mode: "browser",
        payload: {
          post_id: post.id,
          caption: post.caption,
          first_comment: post.first_comment,
          media_url: post.media_url,
          scheduled_at: post.scheduled_at,
        },
        status: "pending",
      })
      .select()
      .single();

    await supabase.from("social_posts").update({ status: "scheduled" }).eq("id", post.id);

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "meta_suite",
      message: "Dispatched Facebook post + first comment injection to Antigravity Meta Studio Bridge.",
      metadata: { task_id: task?.id },
    });

    return NextResponse.json({ ok: true, task });
  }

  if (body.action === "generate_reply") {
    const { data: products } = await supabase.from("synced_products").select("*");
    const result = await generateInboxReply(
      body.customerMessage || "Bhai Ayatul Kursi frame er price koto ar delivery koto din lagbe?",
      (products || []) as SyncedProduct[]
    );

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "meta_suite",
      message: `Generated Smart Inbox reply matched to "${result.matched_product}" (24h policy compliant).`,
      metadata: { matched_product: result.matched_product },
    });

    return NextResponse.json({ ok: true, ...result });
  }

  if (body.action === "meta_studio_task") {
    const taskType = body.studioTaskType || "meta_page_audit";
    const { data: task, error } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: taskType,
        target_system: "meta_suite",
        execution_mode: "browser",
        payload: { page_name: "KothakoliArtbd", studio_url: "https://business.facebook.com/latest/home" },
        status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "meta_suite",
      message: `Queued Meta Business Suite task "${taskType}" on Antigravity CDP Bridge.`,
      metadata: { task_id: task.id },
    });

    return NextResponse.json({ ok: true, task });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

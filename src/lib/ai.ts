import { decryptSecret } from "./crypto";
import { getSupabaseAdminClient } from "./supabase";

async function resolveGeminiKey(): Promise<string> {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    const supabase = getSupabaseAdminClient();
    const { data } = await supabase
      .from("system_settings")
      .select("value")
      .eq("key", "gemini_api_key")
      .maybeSingle();
    if (data?.value) {
      return await decryptSecret(
        data.value,
        process.env.ENCRYPTION_SECRET || "kothakoli-assistant-vault-2026-secure-key"
      );
    }
  } catch {
    // Ignore if table not yet created
  }
  return "";
}

async function callGeminiJson<T>(prompt: string): Promise<T | null> {
  const apiKey = await resolveGeminiKey();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function generateLandingSocialPrep(params: {
  pageTitle: string;
  targetUrl: string;
  utmCampaign: string;
  tone: string;
}) {
  const separator = params.targetUrl.includes("?") ? "&" : "?";
  const utmUrl = `${params.targetUrl}${separator}utm_source=facebook&utm_medium=cpc&utm_campaign=${encodeURIComponent(params.utmCampaign || "kothakoli_promo")}`;

  const aiResult = await callGeminiJson<{
    caption: string;
    first_comment: string;
    ad_angles: Array<{ headline: string; primary_text: string; cta: string }>;
  }>(
    `Create Facebook Page (KothakoliArtbd) post & ad copy angles for Kothakoli (https://kothakoli.com.bd) in ${params.tone} tone.
Landing Page Title: ${params.pageTitle}
Tracked URL: ${utmUrl}
Return JSON with:
- caption: Engaging Bangla + English Facebook post with emojis and 4-5 hashtags.
- first_comment: Short Bangla + English first comment with the exact tracked URL ${utmUrl} and Cash on Delivery note.
- ad_angles: Array of 2 ad variations, each with headline, primary_text, cta.`
  );

  if (aiResult?.caption) {
    return { ...aiResult, utmUrl };
  }

  return {
    utmUrl,
    caption: `✨ ${params.pageTitle} — সরাসরি কথাকলি কারখানা থেকে প্রিমিয়াম মানের কালেকশন!\n\n✅ নিজের ফ্যাক্টরিতে তৈরি ও কঠোর কোয়ালিটি চেক\n✅ সারা বাংলাদেশে দ্রুত ক্যাশ অন ডেলিভারি\n\nঅর্ডার করতে প্রথম কমেন্টের লিংকে ক্লিক করুন অথবা ইনবক্স করুন।\n#Kothakoli #KothakoliArtbd #HomeDecorBD #MadeInBangladesh`,
    first_comment: `🛒 সরাসরি অর্ডার লিংক: ${utmUrl}\n📞 ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে হোম ডেলিভারি!`,
    ad_angles: [
      {
        headline: `${params.pageTitle} — Direct From Kothakoli Factory`,
        primary_text: `কথাকলির নিজস্ব কারখানায় তৈরি প্রিমিয়াম প্রোডাক্ট এখন ক্যাশ অন ডেলিভারিতে অর্ডার করুন।`,
        cta: "SHOP_NOW",
      },
      {
        headline: "Order Now | Nationwide Cash on Delivery",
        primary_text: `Upgrade your space with Kothakoli (${params.pageTitle}). Fast delivery across Bangladesh.`,
        cta: "ORDER_NOW",
      },
    ],
  };
}

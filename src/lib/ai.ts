import { decryptSecret } from "./crypto";
import { getSupabaseAdminClient } from "./supabase";
import type { SyncedProduct } from "./types";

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

export async function generateProductAuditFix(product: SyncedProduct) {
  const aiResult = await callGeminiJson<{
    description: string;
    seo_title: string;
    seo_description: string;
  }>(
    `You are an e-commerce copywriter for Kothakoli (https://kothakoli.com.bd), a Bangladeshi manufacturer of Wall Frames, Wall Clocks, Banners, and Festoons.
Return JSON with keys: description, seo_title, seo_description.
Write a persuasive bilingual (Bangla + English) product description (60-120 words), a concise SEO title (max 60 chars), and an SEO meta description (max 155 chars) for:
Title: ${product.title}
Category: ${product.category}
Price: ${product.sale_price || product.price} BDT`
  );

  if (aiResult?.description) return aiResult;

  const displayPrice = product.sale_price || product.price;
  return {
    description: `কথাকলির নিজস্ব কারখানায় তৈরি প্রিমিয়াম মানের ${product.title} (${product.category})। সরাসরি ফ্যাক্টরি মূল্যে মাত্র ৳${displayPrice} টাকায় পাচ্ছেন সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা। Factory-direct craftsmanship from Kothakoli with durable finishing and safe packaging.`,
    seo_title: `${product.title.slice(0, 42)} | Kothakoli`,
    seo_description: `Order ${product.title} (${product.category}) direct from Kothakoli factory at ৳${displayPrice}. Fast Cash on Delivery across Bangladesh.`,
  };
}

export async function generateLandingPageContent(
  products: SyncedProduct[],
  themeStyle: string,
  campaignGoal: string
) {
  const names = products.map((p) => `${p.title} (৳${p.sale_price || p.price})`).join(", ");
  const aiResult = await callGeminiJson<{
    title: string;
    slug: string;
    blocks_html: string;
    seo_title: string;
    seo_description: string;
    cta_text: string;
  }>(
    `Build a high-converting landing page JSON for Kothakoli (kothakoli.com.bd) featuring: ${names}.
Theme style: ${themeStyle}. Goal: ${campaignGoal}.
Return JSON with keys: title, slug (kebab-case), blocks_html (clean responsive HTML with inline Tailwind-friendly/modern CSS sections: Hero, Product Highlights, Trust Badges, FAQ), seo_title, seo_description, cta_text (in Bangla + English).`
  );

  const primary = products[0];
  const fallbackSlug = (primary?.slug || "kothakoli-special-offer") + "-promo";
  const price = primary?.sale_price || primary?.price || 1290;

  if (aiResult?.blocks_html) {
    return {
      title: aiResult.title,
      slug: aiResult.slug || fallbackSlug,
      blocks_html: aiResult.blocks_html,
      checkout_config: {
        cod_enabled: true,
        inside_dhaka_charge: 70,
        outside_dhaka_charge: 130,
        cta_text: aiResult.cta_text || "অর্ডার করুন (Cash on Delivery)",
      },
      seo_config: {
        meta_title: aiResult.seo_title || `${primary?.title || "Kothakoli"} | Special Offer`,
        meta_description:
          aiResult.seo_description ||
          `Direct from Kothakoli factory. Order ${names} with nationwide Cash on Delivery.`,
        og_image: primary?.image_url || "",
      },
    };
  }

  return {
    title: primary ? `${primary.title} — Campaign Offer` : "Kothakoli Factory Direct Offer",
    slug: fallbackSlug,
    blocks_html: `<section style="font-family:system-ui,sans-serif;max-width:960px;margin:0 auto;padding:32px 20px;color:#0f172a;">
  <div style="background:linear-gradient(135deg,#064e3b,#0f172a);color:#fff;padding:40px 28px;border-radius:16px;text-align:center;">
    <span style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;padding:4px 12px;border-radius:999px;font-size:12px;">KOTHAKOLI FACTORY DIRECT</span>
    <h1 style="font-size:32px;margin:16px 0 12px;line-height:1.2;">${primary?.title || "Premium Wall Frames & Clocks"}</h1>
    <p style="font-size:16px;opacity:0.9;max-width:640px;margin:0 auto 24px;">সরাসরি কথাকলি কারখানা থেকে সেরা মানের প্রোডাক্ট — সাশ্রয়ী মূল্যে ও সারা বাংলাদেশে ক্যাশ অন ডেলিভারিতে।</p>
    <div style="font-size:26px;font-weight:800;color:#34d399;margin-bottom:20px;">Offer Price: ৳${price}</div>
    <a href="#checkout" style="display:inline-block;background:#10b981;color:#022c22;font-weight:700;padding:14px 28px;border-radius:10px;text-decoration:none;">এখনই অর্ডার করুন / Order Now</a>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:24px;">
    <div style="border:1px solid #e2e8f0;border-radius:12px;padding:18px;"><strong>100% In-House Production</strong><p style="font-size:14px;color:#475569;margin-top:6px;">Crafted at Kothakoli's own manufacturing facility with strict QC.</p></div>
    <div style="border:1px solid #e2e8f0;border-radius:12px;padding:18px;"><strong>Cash on Delivery</strong><p style="font-size:14px;color:#475569;margin-top:6px;">ঢাকায় ৳৭০ ও ঢাকার বাইরে ৳১৩০ ডেলিভারি চার্জে হোম ডেলিভারি।</p></div>
    <div style="border:1px solid #e2e8f0;border-radius:12px;padding:18px;"><strong>Safe Replacement</strong><p style="font-size:14px;color:#475569;margin-top:6px;">ডেলিভারির সময় ড্যামেজ থাকলে ফ্রি রিপ্লেসমেন্ট গ্যারান্টি।</p></div>
  </div>
</section>`,
    checkout_config: {
      cod_enabled: true,
      inside_dhaka_charge: 70,
      outside_dhaka_charge: 130,
      cta_text: "অর্ডার কনফার্ম করুন (COD)",
    },
    seo_config: {
      meta_title: `${primary?.title || "Kothakoli"} | Factory Offer`,
      meta_description: `Order ${names} directly from Kothakoli Bangladesh with Cash on Delivery.`,
      og_image: primary?.image_url || "",
    },
  };
}

export async function generateSocialPost(product: SyncedProduct, tone = "persuasive") {
  const aiResult = await callGeminiJson<{ caption: string; first_comment: string }>(
    `Create a Facebook Page post for KothakoliArtbd (https://kothakoli.com.bd) in ${tone} tone.
Product: ${product.title} (${product.category}), Price: ৳${product.sale_price || product.price}.
Return JSON with:
- caption: Engaging Bangla + English promotional post with emojis and 4-5 relevant hashtags.
- first_comment: Short Bangla + English comment with direct order link https://kothakoli.com.bd/products/${product.slug} and Cash on Delivery note.`
  );

  if (aiResult?.caption) return aiResult;

  const price = product.sale_price || product.price;
  return {
    caption: `✨ ঘরের ও অফিসের সৌন্দর্য বাড়াতে কথাকলির নিজস্ব কারখানায় তৈরি **${product.title}**!\n\n✅ প্রিমিয়াম ফিনিশিং ও দীর্ঘস্থায়ী মান\n✅ সরাসরি ফ্যাক্টরি মূল্য: মাত্র ৳${price}\n✅ সারা বাংলাদেশে ক্যাশ অন ডেলিভারি\n\nঅর্ডার করতে ইনবক্স করুন অথবা প্রথম কমেন্টের লিংক ভিজিট করুন।\n#Kothakoli #KothakoliArtbd #WallDecorBD #MadeInBangladesh #HomeDecorBD`,
    first_comment: `🛒 সরাসরি অর্ডার করুন এখানে: https://kothakoli.com.bd/products/${product.slug}\n📞 ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে হোম ডেলিভারি!`,
  };
}

export async function generateInboxReply(customerMessage: string, products: SyncedProduct[]) {
  const catalogSummary = products
    .slice(0, 8)
    .map((p) => `- ${p.title} (${p.category}): ৳${p.sale_price || p.price}, Stock: ${p.stock_status}`)
    .join("\n");

  const aiResult = await callGeminiJson<{ reply: string; matched_product: string }>(
    `You are KothakoliArtbd's polite customer support assistant. Reply in natural Bangla + English within Meta's 24-hour messaging policy.
Live Catalog:
${catalogSummary}
Delivery: Inside Dhaka 70 BDT (1-2 days), Outside Dhaka 130 BDT (2-4 days), Cash on Delivery available. Custom prints supported for Banners, Festoons & Wall Frames.
Customer message: "${customerMessage}"
Return JSON with keys: reply, matched_product.`
  );

  if (aiResult?.reply) return aiResult;

  const first = products[0];
  return {
    reply: `আসসালামু আলাইকুম! কথাকলি আর্ট বিডি-তে স্বাগতম। আপনার মেসেজের জন্য ধন্যবাদ। ${first ? `আমাদের "${first.title}"-এর বর্তমান মূল্য ৳${first.sale_price || first.price}। ` : ""}ঢাকায় ডেলিভারি চার্জ ৳৭০ এবং ঢাকার বাইরে ৳১৩০ (ক্যাশ অন ডেলিভারি)। কাস্টম সাইজ বা প্রিন্টের প্রয়োজন হলে আমাদের জানালে দ্রুত সহায়তা করছি!`,
    matched_product: first?.title || "General Catalog",
  };
}

export async function generateAdCampaignPlan(product: SyncedProduct, dailyBudgetUsd: number) {
  const clampedBudget = Math.min(20, Math.max(5, dailyBudgetUsd || 10));
  const aiResult = await callGeminiJson<{
    campaign_name: string;
    objective: string;
    audiences: string[];
    ad_variations: Array<{ headline: string; primary_text: string; cta: string }>;
  }>(
    `Create a safe Meta Ads campaign plan (strictly PAUSED draft) for Kothakoli: ${product.title} (${product.category}), ৳${product.sale_price || product.price}, Daily Budget: $${clampedBudget}/day.
Return JSON with: campaign_name, objective, audiences (array of 3 targeting segments in Bangladesh), ad_variations (array of 2 Bangla+English variations with headline, primary_text, cta).`
  );

  if (aiResult?.campaign_name) {
    return {
      ...aiResult,
      status: "PAUSED" as const,
      daily_budget_usd: clampedBudget,
    };
  }

  return {
    campaign_name: `[PAUSED] Kothakoli - ${product.category} - ${product.title.slice(0, 24)}`,
    status: "PAUSED" as const,
    daily_budget_usd: clampedBudget,
    objective: "OUTCOME_SALES",
    audiences: [
      "Dhaka & Chattogram Metro — Home Decor, Interior Design & Islamic Art (Age 24-48)",
      "Bangladesh Broad — Engaged Shoppers + Corporate Event & Branding Buyers",
      "Lookalike 1% — Website Purchasers & KothakoliArtbd Page Engagers (180d)",
    ],
    ad_variations: [
      {
        headline: `${product.title} — ৳${product.sale_price || product.price} (Factory Price)`,
        primary_text: `কথাকলির নিজস্ব কারখানায় তৈরি ${product.title} এখন সরাসরি ফ্যাক্টরি মূল্যে! ক্যাশ অন ডেলিভারিতে অর্ডার করুন আজই।`,
        cta: "SHOP_NOW",
      },
      {
        headline: "Direct From Kothakoli Factory | Cash on Delivery",
        primary_text: `Upgrade your space with Kothakoli ${product.category}. Nationwide delivery in 2-4 days with damage replacement guarantee.`,
        cta: "ORDER_NOW",
      },
    ],
  };
}

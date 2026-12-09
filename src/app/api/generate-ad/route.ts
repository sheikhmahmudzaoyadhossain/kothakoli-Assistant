import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { generateTemplateAdCopy } from "@/lib/templates";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const artworkName = String(body.artworkName || "Signature Wall Canvas");
    const dimensionsMaterial = String(body.dimensionsMaterial || "");
    const priceOffer = String(body.priceOffer || "");
    const objective: "landing_page" | "messenger_whatsapp" =
      body.objective === "messenger_whatsapp"
        ? "messenger_whatsapp"
        : "landing_page";

    let apiKey = String(body.geminiApiKey || process.env.GEMINI_API_KEY || "").trim();

    if (!apiKey) {
      try {
        const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
        const supabaseUrl =
          rawUrl && rawUrl.startsWith("http") ? rawUrl : "";
        const serviceKey =
          process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
          "";
        if (supabaseUrl && serviceKey) {
          const sb = createClient(supabaseUrl, serviceKey);
          const { data } = await sb
            .from("app_settings")
            .select("setting_value")
            .eq("setting_key", "gemini_api_key")
            .maybeSingle();
          if (data?.setting_value) {
            apiKey = data.setting_value.trim();
          }
        }
      } catch {
        // Ignore DB lookup errors and fall back to template
      }
    }

    if (!apiKey) {
      return NextResponse.json(
        generateTemplateAdCopy({
          artworkName,
          dimensionsMaterial,
          priceOffer,
          objective,
        })
      );
    }

    const prompt = `You are an elite Meta Ads copywriter for "Kothakoli" (https://kothakoli.com.bd/ | https://www.facebook.com/KothakoliArtbd), a luxury Bangladeshi art, painting show, and wall canvas gallery.
Generate a high-converting Meta Ads creative package for:
- Artwork / Collection: ${artworkName}
- Dimensions & Frame Material: ${dimensionsMaterial || "Museum-grade cotton canvas with floating frame"}
- Price / Offer: ${priceOffer || "Special Gallery Offer"}
- Campaign Objective: ${
      objective === "landing_page"
        ? "Website Landing Page Sales (kothakoli.com.bd)"
        : "Messenger / WhatsApp Custom Canvas Size Order"
    }

Return ONLY valid JSON with these exact string keys:
{
  "primary_text_en": "...",
  "primary_text_bn": "...",
  "headline_en": "...",
  "headline_bn": "...",
  "cta_recommendation": "...",
  "reels_direction": "..."
}
Make the Bangla natural, refined, and culturally resonant for Dhaka/Chattogram/Sylhet art & interior buyers. Include 4 time-stamped beats (0-3s, 3-7s, 7-11s, 11-15s) in reels_direction.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json(
        generateTemplateAdCopy({
          artworkName,
          dimensionsMaterial,
          priceOffer,
          objective,
        })
      );
    }

    const geminiData = await geminiRes.json();
    const rawText =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      primary_text_en: String(parsed.primary_text_en || ""),
      primary_text_bn: String(parsed.primary_text_bn || ""),
      headline_en: String(parsed.headline_en || ""),
      headline_bn: String(parsed.headline_bn || ""),
      cta_recommendation: String(parsed.cta_recommendation || ""),
      reels_direction: String(parsed.reels_direction || ""),
      source: "gemini",
    });
  } catch {
    return NextResponse.json(
      generateTemplateAdCopy({
        artworkName: "Signature Wall Canvas",
        dimensionsMaterial: "",
        priceOffer: "",
        objective: "landing_page",
      })
    );
  }
}

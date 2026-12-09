import type { LandingPage, SetupStep } from "./supabase";

export const DEFAULT_SETUP_STEPS: SetupStep[] = [
  {
    id: "step-1",
    step_number: 1,
    title_en: "Dual-Currency Card & Profile Verification",
    title_bn: "ডুয়াল-কারেন্সি কার্ড এবং প্রোফাইল ভেরিফিকেশন",
    description_en:
      "Prepare your Bangladesh dual-currency Visa/Mastercard with passport endorsement and secure your personal Facebook profile with 2FA and NID verification to prevent ad account restrictions.",
    description_bn:
      "পাসপোর্ট এনডোর্সমেন্টসহ ডুয়াল-কারেন্সি ভিসা/মাস্টারকার্ড প্রস্তুত করুন এবং অ্যাড অ্যাকাউন্ট রেস্ট্রিকশন এড়াতে আপনার ব্যক্তিগত ফেসবুক প্রোফাইলে ২FA ও NID ভেরিফিকেশন সম্পন্ন করুন।",
    checklist_items: [
      {
        id: "1-1",
        text_en:
          "Activate Dual-Currency Visa/Mastercard with USD E-commerce/Passport endorsement",
        text_bn:
          "পাসপোর্ট/ই-কমার্স এনডোর্সমেন্টসহ ডুয়াল-কারেন্সি ভিসা বা মাস্টারকার্ড সক্রিয় করুন",
        done: false,
      },
      {
        id: "1-2",
        text_en:
          "Enable Two-Factor Authentication (2FA) via Authenticator App on Admin Facebook Profile",
        text_bn:
          "অ্যাডমিন ফেসবুক প্রোফাইলে Authenticator অ্যাপের মাধ্যমে ২FA চালু করুন",
        done: false,
      },
      {
        id: "1-3",
        text_en:
          "Complete Identity Confirmation (NID / Passport) in Facebook Account Quality",
        text_bn:
          "Facebook Account Quality-তে NID বা পাসপোর্ট দিয়ে আইডেন্টিটি ভেরিফিকেশন সম্পন্ন করুন",
        done: false,
      },
    ],
    is_completed: false,
    user_notes: "",
  },
  {
    id: "step-2",
    step_number: 2,
    title_en: "Optimize Kothakoli Facebook Page",
    title_bn: "কথাকলি ফেসবুক পেজ অপ্টিমাইজেশন",
    description_en:
      "Transform https://www.facebook.com/KothakoliArtbd into a high-trust luxury gallery storefront before spending on ads.",
    description_bn:
      "বিজ্ঞাপন চালানোর আগে https://www.facebook.com/KothakoliArtbd পেজটিকে একটি বিশ্বস্ত আর্ট গ্যালারি স্টোরফ্রন্ট হিসেবে সাজিয়ে নিন।",
    checklist_items: [
      {
        id: "2-1",
        text_en:
          "Set Page Category to Art Gallery / Home Decor and link https://kothakoli.com.bd/",
        text_bn:
          "পেজ ক্যাটাগরি Art Gallery / Home Decor সেট করুন এবং https://kothakoli.com.bd/ লিংক করুন",
        done: false,
      },
      {
        id: "2-2",
        text_en:
          "Upload high-resolution gallery wall cover mockup & clean Kothakoli logo",
        text_bn:
          "উচ্চ-রেজুলেশনের গ্যালারি ওয়াল কভার মকআপ ও কথাকলি লোগো আপলোড করুন",
        done: false,
      },
      {
        id: "2-3",
        text_en:
          "Publish 8-10 organic posts: room-staging photos, brushstroke texture close-ups, and canvas size guide",
        text_bn:
          "৮-১০টি অর্গানিক পোস্ট করুন: রুম-স্টেজিং ছবি, টেক্সচার ক্লোজ-আপ এবং ক্যানভাস সাইজ গাইড",
        done: false,
      },
    ],
    is_completed: false,
    user_notes: "",
  },
  {
    id: "step-3",
    step_number: 3,
    title_en: "Meta Business Portfolio & USD Ad Account",
    title_bn: "মেটা বিজনেস পোর্টফোলিও ও USD অ্যাড অ্যাকাউন্ট",
    description_en:
      "Create a dedicated Meta Business Portfolio, configure a USD ad account with Asia/Dhaka timezone, and bind your endorsed card.",
    description_bn:
      "একটি ডেডিকেটেড মেটা বিজনেস পোর্টফোলিও তৈরি করুন, Asia/Dhaka টাইমজোনে USD অ্যাড অ্যাকাউন্ট সেটআপ করুন এবং কার্ড যুক্ত করুন।",
    checklist_items: [
      {
        id: "3-1",
        text_en:
          "Create Meta Business Portfolio for Kothakoli & assign 2nd trusted admin as backup",
        text_bn:
          "কথাকলির জন্য মেটা বিজনেস পোর্টফোলিও তৈরি করুন এবং ব্যাকআপ হিসেবে ২য় অ্যাডমিন যোগ করুন",
        done: false,
      },
      {
        id: "3-2",
        text_en:
          "Create Ad Account with Currency = USD and Time Zone = (GMT+06:00) Asia/Dhaka",
        text_bn:
          "কারেন্সি USD এবং টাইমজোন (GMT+06:00) Asia/Dhaka দিয়ে অ্যাড অ্যাকাউন্ট তৈরি করুন",
        done: false,
      },
      {
        id: "3-3",
        text_en:
          "Bind Dual-Currency Visa/Mastercard in Billing & Payments and verify small test hold",
        text_bn:
          "Billing & Payments-এ ডুয়াল-কারেন্সি কার্ড যুক্ত করে ভেরিফিকেশন সম্পন্ন করুন",
        done: false,
      },
    ],
    is_completed: false,
    user_notes: "",
  },
  {
    id: "step-4",
    step_number: 4,
    title_en: "Domain Verification, Pixel & CAPI Setup",
    title_bn: "ডোমেইন ভেরিফিকেশন, পিক্সেল এবং CAPI সেটআপ",
    description_en:
      "Verify kothakoli.com.bd in Business Settings and configure Meta Pixel + Conversions API (CAPI) for accurate tracking.",
    description_bn:
      "Business Settings-এ kothakoli.com.bd ডোমেইন ভেরিফাই করুন এবং সঠিক ট্র্যাকিংয়ের জন্য মেটা পিক্সেল ও CAPI সেটআপ করুন।",
    checklist_items: [
      {
        id: "4-1",
        text_en:
          "Verify kothakoli.com.bd via DNS TXT record or Meta-tag in Brand Safety > Domains",
        text_bn:
          "Brand Safety > Domains-এ DNS TXT বা মেটা-ট্যাগ দিয়ে kothakoli.com.bd ভেরিফাই করুন",
        done: false,
      },
      {
        id: "4-2",
        text_en: "Install Meta Pixel + Conversions API (CAPI) on kothakoli.com.bd",
        text_bn:
          "kothakoli.com.bd ওয়েবসাইটে মেটা পিক্সেল এবং Conversions API (CAPI) যুক্ত করুন",
        done: false,
      },
      {
        id: "4-3",
        text_en:
          "Test & confirm events: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase",
        text_bn:
          "ইভেন্টগুলো টেস্ট করুন: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase",
        done: false,
      },
    ],
    is_completed: false,
    user_notes: "",
  },
  {
    id: "step-5",
    step_number: 5,
    title_en: "Campaign Launch & 72-Hour Learning Rules",
    title_bn: "ক্যাম্পেইন লঞ্চ এবং ৭২ ঘণ্টার লার্নিং নিয়ম",
    description_en:
      "Launch Sales campaigns for website landing pages alongside Messaging/WhatsApp Carousel ads for custom canvas orders.",
    description_bn:
      "ল্যান্ডিং পেজের জন্য Sales ক্যাম্পেইন এবং কাস্টম ক্যানভাস অর্ডারের জন্য Messaging/WhatsApp ক্যারোসেল বিজ্ঞাপন চালু করুন।",
    checklist_items: [
      {
        id: "5-1",
        text_en:
          "Launch Campaign 1: Sales Objective (Purchase/InitiateCheckout) -> kothakoli.com.bd landing pages",
        text_bn:
          "ক্যাম্পেইন ১: Sales Objective (Purchase/InitiateCheckout) -> kothakoli.com.bd ল্যান্ডিং পেজ",
        done: false,
      },
      {
        id: "5-2",
        text_en:
          "Launch Campaign 2: Engagement/Messages (Messenger & WhatsApp Carousel) for Custom Canvas Sizes",
        text_bn:
          "ক্যাম্পেইন ২: কাস্টম ক্যানভাস সাইজের জন্য Messenger ও WhatsApp ক্যারোসেল বিজ্ঞাপন",
        done: false,
      },
      {
        id: "5-3",
        text_en:
          "Observe 72-Hour Learning Phase rule: DO NOT edit budget, targeting, or creative for 72 hours",
        text_bn:
          "৭২ ঘণ্টার লার্নিং ফেজ নিয়ম: প্রথম ৭২ ঘণ্টা বাজেট, টার্গেটিং বা ক্রিয়েটিভ এডিট করবেন না",
        done: false,
      },
    ],
    is_completed: false,
    user_notes: "",
  },
];

export const DEFAULT_LANDING_PAGES: LandingPage[] = [
  {
    id: "lp-1",
    name: "Islamic Calligraphy Collection",
    path: "/calligraphy",
    full_url: "https://kothakoli.com.bd/calligraphy",
    pixel_pageview: true,
    pixel_viewcontent: true,
    pixel_addtocart: true,
    pixel_initiatecheckout: true,
    pixel_purchase: true,
    utm_campaign: "kothakoli_calligraphy_sales",
    utm_content: "reels_gold_frame",
    generated_utm_url:
      "https://kothakoli.com.bd/calligraphy?utm_source=facebook&utm_medium=paid_social&utm_campaign=kothakoli_calligraphy_sales&utm_content=reels_gold_frame",
    notes: "Primary landing page for Surah & Arabic Calligraphy canvas editions.",
  },
  {
    id: "lp-2",
    name: "3-Piece Living Room Canvas",
    path: "/living-room-canvas",
    full_url: "https://kothakoli.com.bd/living-room-canvas",
    pixel_pageview: true,
    pixel_viewcontent: true,
    pixel_addtocart: true,
    pixel_initiatecheckout: false,
    pixel_purchase: false,
    utm_campaign: "kothakoli_livingroom_triptych",
    utm_content: "carousel_room_staging",
    generated_utm_url:
      "https://kothakoli.com.bd/living-room-canvas?utm_source=facebook&utm_medium=paid_social&utm_campaign=kothakoli_livingroom_triptych&utm_content=carousel_room_staging",
    notes: "Triptych & oversized living room wall art sets; verify checkout & purchase events.",
  },
  {
    id: "lp-3",
    name: "Abstract Painting Show",
    path: "/painting-show",
    full_url: "https://kothakoli.com.bd/painting-show",
    pixel_pageview: true,
    pixel_viewcontent: true,
    pixel_addtocart: false,
    pixel_initiatecheckout: false,
    pixel_purchase: false,
    utm_campaign: "kothakoli_painting_show_launch",
    utm_content: "video_studio_closeup",
    generated_utm_url:
      "https://kothakoli.com.bd/painting-show?utm_source=facebook&utm_medium=paid_social&utm_campaign=kothakoli_painting_show_launch&utm_content=video_studio_closeup",
    notes: "Curated painting exhibition showcase & limited edition hand-painted works.",
  },
];

export interface TargetingPreset {
  id: string;
  name_en: string;
  name_bn: string;
  badge: string;
  locations: string;
  age: string;
  gender: string;
  interests: string[];
  placements: string;
  summary_text: string;
}

export const TARGETING_PRESETS: TargetingPreset[] = [
  {
    id: "bd-metro-luxury",
    name_en: "BD Metro Interior & Art Collectors",
    name_bn: "ঢাকা-চট্টগ্রাম-সিলেট ইন্টেরিয়র ও আর্ট কালেক্টর",
    badge: "Recommended Primary",
    locations: "Dhaka (+15 km), Chattogram (+15 km), Sylhet (+10 km)",
    age: "24 – 50",
    gender: "All",
    interests: [
      "Interior design",
      "Home decor",
      "Fine art",
      "Contemporary art",
      "Wall art",
      "Architecture",
    ],
    placements: "Advantage+ Placements (Focus: IG/FB Feed + Reels)",
    summary_text:
      "Locations: Dhaka, Chattogram, Sylhet (People living in or recently in) | Age: 24-50 | Detailed Targeting: Interior design, Home decor, Fine art, Contemporary art, Wall art, Architecture | Placements: Advantage+ (FB/IG Feed + Reels)",
  },
  {
    id: "bd-broad-algo",
    name_en: "Bangladesh Broad Targeting (Creative-Led)",
    name_bn: "বাংলাদেশ ব্রড টার্গেটিং (ক্রিয়েটিভ-নির্ভর)",
    badge: "Best for Scaling",
    locations: "Dhaka, Chattogram, Sylhet, Rajshahi, Khulna",
    age: "23 – 52",
    gender: "All",
    interests: ["No detailed interests (Broad — let Pixel & creative qualify buyers)"],
    placements: "Advantage+ Placements",
    summary_text:
      "Locations: Dhaka, Chattogram, Sylhet, Rajshahi, Khulna | Age: 23-52 | Detailed Targeting: Broad (None) | Optimize for: Purchase / InitiateCheckout | Let room-staging Reels video filter high-intent art buyers.",
  },
  {
    id: "bd-calligraphy-gifting",
    name_en: "New Home & Luxury Calligraphy Buyers",
    name_bn: "নতুন বাড়ি ও ইসলামিক ক্যালিগ্রাফি ক্রেতা",
    badge: "High-Intent Niche",
    locations: "Dhaka (Gulshan, Banani, Dhanmondi, Uttara, Bashundhara), Chattogram, Sylhet",
    age: "26 – 55",
    gender: "All",
    interests: [
      "Islamic art",
      "Calligraphy",
      "Luxury real estate",
      "Home improvement",
      "Furniture",
    ],
    placements: "Facebook Feed, Instagram Feed, Facebook Messenger",
    summary_text:
      "Locations: Dhaka Metro affluent zones, Chattogram, Sylhet | Age: 26-55 | Detailed Targeting: Islamic art, Calligraphy, Luxury real estate, Home improvement, Furniture | Objective: Sales or Messenger/WhatsApp",
  },
];

export interface GeneratedAdOutput {
  primary_text_en: string;
  primary_text_bn: string;
  headline_en: string;
  headline_bn: string;
  cta_recommendation: string;
  reels_direction: string;
  source: "gemini" | "template";
}

export function generateTemplateAdCopy(input: {
  artworkName: string;
  dimensionsMaterial: string;
  priceOffer: string;
  objective: "landing_page" | "messenger_whatsapp";
}): GeneratedAdOutput {
  const artwork = input.artworkName.trim() || "Signature Wall Canvas";
  const specs =
    input.dimensionsMaterial.trim() ||
    "Museum-grade cotton canvas with floating gold/teak frame";
  const price = input.priceOffer.trim() || "Special Exhibition Offer";
  const isLanding = input.objective === "landing_page";

  const primary_text_en = isLanding
    ? `Transform bare walls into a timeless sanctuary with Kothakoli's "${artwork}".\n\nCrafted on ${specs}, each piece brings gallery-grade depth and warmth to your living room or studio.\n\n• Price & Offer: ${price}\n• Ready to hang with secure nationwide delivery across Bangladesh.\n\nExplore the collection & reserve yours directly at https://kothakoli.com.bd/`
    : `Looking for a statement piece tailored to your exact wall space? Discover Kothakoli's "${artwork}".\n\nFinished with ${specs}, we also craft custom dimensions to match your sofa, foyer, or office palette.\n\n• Starting / Offer: ${price}\n• Message us your wall photo or preferred size for a complimentary placement mockup.\n\nTap "Send Message" to chat with our Kothakoli art curator on Messenger or WhatsApp.`;

  const primary_text_bn = isLanding
    ? `আপনার ঘরের শূন্য দেয়ালকে সাজিয়ে তুলুন শিল্পের ছোঁয়ায় — কথাকলির "${artwork}" কালেকশন।\n\n• সাইজ ও ম্যাটেরিয়াল: ${specs}\n• মূল্য ও অফার: ${price}\n• ঢাকা ও সারা বাংলাদেশে নিরাপদ হোম ডেলিভারি ও রেডি-টু-হ্যাং ফিনিশিং।\n\nগ্যালারি থেকে আপনার পছন্দের আর্টওয়ার্কটি অর্ডার করতে ভিজিট করুন: https://kothakoli.com.bd/`
    : `আপনার বসার ঘর বা অফিসের দেয়ালের মাপ অনুযায়ী কাস্টম ওয়াল ক্যানভাস খুঁজছেন? কথাকলির "${artwork}" হতে পারে আপনার সেরা পছন্দ।\n\n• ম্যাটেরিয়াল: ${specs}\n• অফার: ${price}\n• আপনার দেয়ালের ছবি বা পছন্দের সাইজ ইনবক্স করুন — আমরাই সাজেশন ও মকআপ পাঠিয়ে দেবো।\n\nঅর্ডার বা কাস্টম সাইজের জন্য এখনই "Send Message" বাটনে ক্লিক করুন।`;

  const headline_en = isLanding
    ? `${artwork} | Kothakoli Art Gallery`
    : `Custom ${artwork} — Message Kothakoli`;

  const headline_bn = isLanding
    ? `${artwork} — কথাকলি ওয়াল ক্যানভাস`
    : `কাস্টম সাইজ ${artwork} — ইনবক্স করুন`;

  const cta_recommendation = isLanding
    ? "Shop Now (URL: https://kothakoli.com.bd/)"
    : "Send Message (Messenger / WhatsApp Click-to-Chat)";

  const reels_direction = [
    `0-3s (Hook): Slow gimbal push-in on "${artwork}" hanging above a warm-lit sofa or console table; soft natural daylight.`,
    `3-7s (Texture & Craft): Macro 45-degree close-up showing ${specs} — highlight canvas weave, brushwork/ink depth, and frame corner joinery.`,
    `7-11s (Scale & Room Context): Wide shot revealing the full living room proportion with subtle text overlay: "${price}".`,
    `11-15s (CTA End-Card): Kothakoli logo + "${isLanding ? "Order at kothakoli.com.bd" : "Message us your wall size on Messenger/WhatsApp"}".`,
  ].join("\n");

  return {
    primary_text_en,
    primary_text_bn,
    headline_en,
    headline_bn,
    cta_recommendation,
    reels_direction,
    source: "template",
  };
}

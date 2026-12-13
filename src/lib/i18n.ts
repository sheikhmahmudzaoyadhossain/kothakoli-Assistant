import type { Language } from "./types";

export const UI_TEXT = {
  en: {
    brand: "kothakoli-Assistant",
    brandSub: "Cloudflare + Supabase Control Panel",
    nav: {
      overview: "Overview",
      landingPages: "Landing Pages",
      metaSuite: "Facebook & Ad Prep",
      pixelGuard: "Pixel & Traffic Guard",
      settings: "Meta & API Settings",
    },
    controls: {
      darkMode: "Dark",
      lightMode: "Light",
    },
    kpis: {
      landingPages: "Saved Landing Pages",
      pixelHealthy: "Pixel-Verified Pages",
      socialPosts: "Prepared FB Posts",
      recentLogs: "Activity Events",
    },
    modules: {
      overviewDesc: "All your Kothakoli landing pages, Facebook post/ad prep, and Pixel health in one cloud dashboard.",
      landingDesc: "Add & inspect landing page URLs from kothakoli.com.bd for Facebook posts and ad campaigns.",
      metaDesc: "Prepare KothakoliArtbd Facebook posts, UTM links, and ad copy angles for any landing page.",
      pixelDesc: "Verify Meta Pixel events on your landing pages and configure Fake Traffic Guard rules.",
      settingsDesc: "Store Meta Page ID, Ad Account ID, Pixel ID, Graph Token, and Gemini API Key in Supabase.",
    },
  },
  bn: {
    brand: "কথাকলি-অ্যাসিস্ট্যান্ট",
    brandSub: "ক্লাউডফ্লেয়ার + সুপাবেজ কন্ট্রোল প্যানেল",
    nav: {
      overview: "ওভারভিউ",
      landingPages: "ল্যান্ডিং পেজ",
      metaSuite: "ফেসবুক ও অ্যাড প্রেপ",
      pixelGuard: "পিক্সেল ও ট্রাফিক গার্ড",
      settings: "মেটা ও এপিআই সেটিংস",
    },
    controls: {
      darkMode: "ডার্ক",
      lightMode: "লাইট",
    },
    kpis: {
      landingPages: "সেভড ল্যান্ডিং পেজ",
      pixelHealthy: "পিক্সেল-ভেরিফায়েড পেজ",
      socialPosts: "প্রস্তুত ফেসবুক পোস্ট",
      recentLogs: "অ্যাক্টিভিটি লগ",
    },
    modules: {
      overviewDesc: "কথাকলি ল্যান্ডিং পেজ, ফেসবুক পোস্ট/অ্যাড প্রেপ এবং পিক্সেল স্বাস্থ্য এক ড্যাশবোর্ডে।",
      landingDesc: "ফেসবুক পোস্ট ও অ্যাডের জন্য kothakoli.com.bd ল্যান্ডিং পেজ URL যোগ ও ইনস্পেক্ট করুন।",
      metaDesc: "যেকোনো ল্যান্ডিং পেজের জন্য KothakoliArtbd ফেসবুক পোস্ট, UTM লিংক ও অ্যাড কপি তৈরি করুন।",
      pixelDesc: "ল্যান্ডিং পেজে মেটা পিক্সেল ইভেন্ট যাচাই করুন এবং ফেক ট্রাফিক গার্ড নিয়ম সেট করুন।",
      settingsDesc: "সুপাবেজে মেটা পেজ আইডি, অ্যাড অ্যাকাউন্ট, পিক্সেল, গ্রাফ টোকেন ও জেমিনি কী সেভ করুন।",
    },
  },
} as const;

export function getText(lang: Language) {
  return UI_TEXT[lang];
}

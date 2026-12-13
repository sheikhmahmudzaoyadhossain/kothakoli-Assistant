import type { Language } from "./types";

export const UI_TEXT = {
  en: {
    brand: "kothakoli-Assistant",
    brandSub: "Factory & Meta Automation OS",
    nav: {
      overview: "Overview",
      websiteSync: "Website & Admin Sync",
      landingStudio: "Landing Page Importer",
      metaSuite: "Facebook & Meta Suite",
      pixelAds: "Pixel, CAPI & Ads Manager",
      taskQueue: "Task Queue & Live Logs",
      settings: "Integrations & Vault",
    },
    controls: {
      globalMode: "Global Master Switch",
      auto: "AUTO",
      manual: "MANUAL",
      runNow: "Run Now",
      approvePush: "Approve & Push",
      darkMode: "Dark",
      lightMode: "Light",
      workerOnline: "Antigravity CDP Bridge",
      pausedSafe: "PAUSED (SAFE)",
    },
    kpis: {
      syncedProducts: "Synced Products",
      landingPages: "Active Landing Pages",
      pixelHealth: "Meta Pixel Health",
      pendingTasks: "Pending Tasks",
      dailyPosts: "Scheduled / Daily Posts",
    },
    modules: {
      overviewDesc: "Real-time factory catalog, landing page, Meta suite, and worker telemetry.",
      websiteDesc: "Mirror kothakoli.com.bd catalog, auto-audit SEO/descriptions, and push fixes.",
      landingDesc: "Fetch, inspect & import kothakoli.com.bd campaign landing page URLs for Meta ads.",
      metaDesc: "Automated KothakoliArtbd page posts, first-comment links & smart inbox replies.",
      pixelDesc: "Meta Pixel event diagnostics and Safe PAUSED Ad Campaign builder.",
      queueDesc: "Live execution queue for Antigravity Browser Worker & API tasks.",
      settingsDesc: "Encrypted Supabase vault for Kothakoli Admin, Meta Graph API, Gemini & CDP.",
    },
  },
  bn: {
    brand: "কথাকলি-অ্যাসিস্ট্যান্ট",
    brandSub: "ফ্যাক্টরি ও মেটা অটোমেশন ওএস",
    nav: {
      overview: "ওভারভিউ",
      websiteSync: "ওয়েবসাইট ও অ্যাডমিন সিঙ্ক",
      landingStudio: "ল্যান্ডিং পেজ ইমপোর্টার",
      metaSuite: "ফেসবুক ও মেটা স্যুইট",
      pixelAds: "পিক্সেল, CAPI ও অ্যাডস",
      taskQueue: "টাস্ক কিউ ও লাইভ লগ",
      settings: "ইন্টিগ্রেশন ও ভল্ট",
    },
    controls: {
      globalMode: "গ্লোবাল মাস্টার সুইচ",
      auto: "অটো",
      manual: "ম্যানুয়াল",
      runNow: "এখনই চালান",
      approvePush: "অনুমোদন ও পুশ",
      darkMode: "ডার্ক",
      lightMode: "লাইট",
      workerOnline: "অ্যান্টিগ্র্যাভিটি CDP ব্রিজ",
      pausedSafe: "পজড (নিরাপদ)",
    },
    kpis: {
      syncedProducts: "সিঙ্কড প্রোডাক্ট",
      landingPages: "অ্যাক্টিভ ল্যান্ডিং পেজ",
      pixelHealth: "মেটা পিক্সেল স্বাস্থ্য",
      pendingTasks: "পেন্ডিং টাস্ক",
      dailyPosts: "শিডিউলড / দৈনিক পোস্ট",
    },
    modules: {
      overviewDesc: "লাইভ ফ্যাক্টরি ক্যাটালগ, ল্যান্ডিং পেজ, মেটা স্যুইট ও ওয়ার্কার টেলিমেট্রি।",
      websiteDesc: "kothakoli.com.bd ক্যাটালগ মিরর, অটো-অডিট এবং অ্যাডমিন প্যানেলে সরাসরি আপডেট।",
      landingDesc: "মেটা অ্যাডসের জন্য kothakoli.com.bd ল্যান্ডিং পেজ URL ফেচ, ইনস্পেক্ট ও ইমপোর্ট করুন।",
      metaDesc: "KothakoliArtbd পেজ পোস্ট শিডিউলার, ফার্স্ট-কমেন্ট লিংক ও স্মার্ট ইনবক্স রিপ্লাই।",
      pixelDesc: "মেটা পিক্সেল ইভেন্ট ডায়াগনস্টিকস এবং নিরাপদ PAUSED অ্যাড ক্যাম্পেইন বিল্ডার।",
      queueDesc: "অ্যান্টিগ্র্যাভিটি ব্রাউজার ওয়ার্কার এবং এপিআই টাস্কের লাইভ কিউ ও লগ।",
      settingsDesc: "কথাকলি অ্যাডমিন, মেটা এপিআই, জেমিনি ও CDP পোর্টের এনক্রিপ্টেড ভল্ট।",
    },
  },
} as const;

export function getText(lang: Language) {
  return UI_TEXT[lang];
}

"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Copy, Send } from "lucide-react";
import type { LandingPage, Language, SocialPost } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { StatusBadge } from "./StatusBadge";

interface AdAngle {
  headline: string;
  primary_text: string;
  cta: string;
}

export function MetaSuitePanel({
  lang,
  landingPages,
  socialPosts,
  initialUrl,
  initialTitle,
  onRefresh,
}: {
  lang: Language;
  landingPages: LandingPage[];
  socialPosts: SocialPost[];
  initialUrl?: string;
  initialTitle?: string;
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [targetUrl, setTargetUrl] = useState(
    initialUrl || landingPages[0]?.published_url || "https://kothakoli.com.bd/"
  );
  const [pageTitle, setPageTitle] = useState(
    initialTitle || landingPages[0]?.title || "Kothakoli Featured Collection"
  );
  const [utmCampaign, setUtmCampaign] = useState("kothakoli_fb_campaign");
  const [tone, setTone] = useState("persuasive");
  const [adAngles, setAdAngles] = useState<AdAngle[]>([]);
  const [utmUrl, setUtmUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (initialUrl) setTargetUrl(initialUrl);
    if (initialTitle) setPageTitle(initialTitle);
  }, [initialUrl, initialTitle]);

  async function handleGeneratePrep() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_prep",
          targetUrl,
          pageTitle,
          utmCampaign,
          tone,
        }),
      });
      const json = (await res.json()) as {
        adAngles?: AdAngle[];
        utmUrl?: string;
        error?: string;
      };
      if (json.adAngles) setAdAngles(json.adAngles);
      if (json.utmUrl) setUtmUrl(json.utmUrl);
      if (json.error) setMessage(json.error);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishPost(postId: string) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish_post", postId }),
      });
      const json = (await res.json()) as { fb_post_id?: string; error?: string };
      if (json.fb_post_id) {
        setMessage(`Published to KothakoliArtbd (Post ID: ${json.fb_post_id})`);
      } else if (json.error) {
        setMessage(json.error);
      }
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {t.nav.metaSuite}
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t.modules.metaDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Prep Builder */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <h2 className="text-sm font-semibold">Select Landing Page & Campaign UTM</h2>

          <select
            value={targetUrl}
            onChange={(e) => {
              const url = e.target.value;
              setTargetUrl(url);
              const found = landingPages.find((p) => p.published_url === url);
              if (found) setPageTitle(found.title);
            }}
            className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          >
            {landingPages.map((lp) => (
              <option key={lp.id} value={lp.published_url}>
                {lp.title} ({lp.published_url})
              </option>
            ))}
            {landingPages.length === 0 && (
              <option value="https://kothakoli.com.bd/">https://kothakoli.com.bd/</option>
            )}
          </select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="utm_campaign name"
              className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent font-mono"
            />
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            >
              <option value="persuasive">Persuasive Offer (BN + EN)</option>
              <option value="storytelling">Factory Craftsmanship</option>
              <option value="urgent">Limited Stock Offer</option>
            </select>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGeneratePrep}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {busy ? "Preparing..." : "Generate FB Post, UTM Link & Ad Angles"}
          </button>

          {message && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
              {message}
            </div>
          )}

          {utmUrl && (
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between gap-2">
              <span className="font-mono truncate">{utmUrl}</span>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(utmUrl)}
                className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                title="Copy UTM URL"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {adAngles.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <div className="text-xs font-semibold text-zinc-500">Ad Copy Angles</div>
              {adAngles.map((a, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1"
                >
                  <div className="font-semibold">{a.headline}</div>
                  <p className="text-zinc-600 dark:text-zinc-400">{a.primary_text}</p>
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    CTA: {a.cta}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved FB Posts */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
          <h2 className="text-sm font-semibold">Prepared KothakoliArtbd Posts ({socialPosts.length})</h2>
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {socialPosts.map((post) => (
              <div
                key={post.id}
                className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={post.status} />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard?.writeText(`${post.caption}\n\n${post.first_comment}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-zinc-300 dark:border-zinc-700 text-[11px] cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handlePublishPost(post.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Publish Graph API
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                  {post.caption}
                </p>
                {post.first_comment && (
                  <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[11px]">
                    <strong>First Comment:</strong> {post.first_comment}
                  </div>
                )}
              </div>
            ))}
            {socialPosts.length === 0 && (
              <div className="text-xs text-zinc-500 py-8 text-center">
                No posts prepared yet. Select a landing page and generate one on the left.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

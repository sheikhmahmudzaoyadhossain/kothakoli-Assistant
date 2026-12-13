"use client";

import React, { useState } from "react";
import { Search, ExternalLink, Trash2, Share2, Activity } from "lucide-react";
import type { LandingPage, Language } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { StatusBadge } from "./StatusBadge";

export function LandingStudioPanel({
  lang,
  landingPages,
  onRefresh,
  onSelectForMeta,
  onSelectForPixel,
}: {
  lang: Language;
  landingPages: LandingPage[];
  onRefresh: () => void;
  onSelectForMeta: (url: string, title: string) => void;
  onSelectForPixel: (url: string) => void;
}) {
  const t = getText(lang);
  const [targetUrl, setTargetUrl] = useState("https://kothakoli.com.bd/");
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  async function handleImportUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!targetUrl.trim()) return;
    setBusy(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_url", url: targetUrl.trim() }),
      });
      const json = (await res.json()) as { landingPage?: LandingPage; error?: string };
      if (json.landingPage) {
        setStatusMessage(`Added: ${json.landingPage.title}`);
        setTargetUrl("");
      } else if (json.error) {
        setStatusMessage(json.error);
      }
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", landingPageId: id }),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {t.nav.landingPages}
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t.modules.landingDesc}</p>
      </div>

      {/* Add URL Form */}
      <form
        onSubmit={handleImportUrl}
        className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="url"
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          placeholder="https://kothakoli.com.bd/..."
          className="flex-1 px-3.5 py-2.5 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent font-mono"
          required
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white cursor-pointer shrink-0"
        >
          <Search className="w-4 h-4" />
          {busy ? "Fetching..." : "Fetch & Save URL"}
        </button>
      </form>

      {statusMessage && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
          {statusMessage}
        </div>
      )}

      {/* Saved Landing Pages List */}
      <div className="space-y-3">
        {landingPages.map((lp) => {
          const cfg = (lp.checkout_config || {}) as {
            detected_pixel_ids?: string[];
            detected_events?: string[];
          };
          const pixels = cfg.detected_pixel_ids || [];
          return (
            <div
              key={lp.id}
              className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {lp.title}
                  </h3>
                  <StatusBadge status={pixels.length > 0 ? "ACTIVE" : "WARNING"} />
                </div>
                <a
                  href={lp.published_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-mono hover:underline truncate"
                >
                  {lp.published_url}
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                {lp.seo_config?.meta_description && (
                  <p className="text-xs text-zinc-500 line-clamp-1">
                    {lp.seo_config.meta_description}
                  </p>
                )}
                <div className="text-[11px] text-zinc-500 font-mono">
                  Pixel IDs: {pixels.join(", ") || "None detected"}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectForMeta(lp.published_url, lp.title)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  FB Post / Ad Prep
                </button>
                <button
                  type="button"
                  onClick={() => onSelectForPixel(lp.published_url)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  Check Pixel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(lp.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 border border-transparent hover:border-rose-500/30 cursor-pointer"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {landingPages.length === 0 && (
          <div className="p-10 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center text-xs text-zinc-500">
            No landing pages saved yet. Paste a <span className="font-mono">https://kothakoli.com.bd/...</span> URL above to add it.
          </div>
        )}
      </div>
    </div>
  );
}

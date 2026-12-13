"use client";

import React, { useState } from "react";
import { Globe, Search, Eye, ShieldCheck, ExternalLink } from "lucide-react";
import type { LandingPage, Language, ModuleMode, SyncedProduct } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { ModuleHeaderBar, StatusBadge } from "./StatusBadge";

const PRESET_URLS = [
  "https://kothakoli.com.bd/",
  "https://kothakoli.com.bd/shop",
  "https://kothakoli.com.bd/category/wall-frames",
  "https://kothakoli.com.bd/category/wall-clocks",
];

export function LandingStudioPanel({
  lang,
  mode,
  onToggleMode,
  landingPages,
  onRefresh,
}: {
  lang: Language;
  mode: ModuleMode;
  onToggleMode: () => void;
  products?: SyncedProduct[];
  landingPages: LandingPage[];
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [targetUrl, setTargetUrl] = useState("https://kothakoli.com.bd/");
  const [queueAdminInspect, setQueueAdminInspect] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "pixels" | "seo" | "content">("overview");
  const [selectedPage, setSelectedPage] = useState<LandingPage | null>(landingPages[0] || null);
  const [statusMessage, setStatusMessage] = useState("");

  async function handleImportUrl(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!targetUrl.trim()) return;
    setBusy(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "import_url",
          url: targetUrl.trim(),
          queueAdminInspect,
        }),
      });
      const json = (await res.json()) as {
        landingPage?: LandingPage;
        error?: string;
      };
      if (json.landingPage) {
        setSelectedPage(json.landingPage);
        setStatusMessage(`Imported ${json.landingPage.published_url}`);
      } else if (json.error) {
        setStatusMessage(json.error);
      }
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeepInspect(id: string) {
    setBusy(true);
    setStatusMessage("");
    try {
      await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deep_inspect", landingPageId: id }),
      });
      setStatusMessage("Queued Deep Admin Browser inspection via Antigravity CDP Worker.");
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  const current = selectedPage || landingPages[0] || null;
  const checkoutMeta = (current?.checkout_config || {}) as {
    detected_prices?: string[];
    detected_pixel_ids?: string[];
    detected_events?: string[];
    fetch_status?: string;
  };

  return (
    <div className="space-y-6">
      <ModuleHeaderBar
        title={t.nav.landingStudio}
        description={t.modules.landingDesc}
        mode={mode}
        onToggleMode={onToggleMode}
        onRunNow={() => handleImportUrl()}
        running={busy}
        lang={lang}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: URL Fetcher & Imported Campaign Targets */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Import Campaign Landing URL
          </h2>
          <p className="text-xs text-zinc-500">
            Fetch an existing landing page from <span className="font-mono">kothakoli.com.bd</span> to inspect its SEO, product prices, and Meta Pixel IDs for your ad campaigns.
          </p>

          <form onSubmit={handleImportUrl} className="space-y-3">
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://kothakoli.com.bd/landing/..."
              className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent font-mono"
              required
            />

            <div className="flex flex-wrap gap-1.5">
              {PRESET_URLS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetUrl(preset)}
                  className="px-2 py-1 rounded text-[11px] font-mono border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                >
                  {preset.replace("https://kothakoli.com.bd", "") || "/"}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={queueAdminInspect}
                onChange={(e) => setQueueAdminInspect(e.target.checked)}
                className="accent-emerald-600"
              />
              Also queue authenticated Admin Browser inspect
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white cursor-pointer"
            >
              <Search className="w-4 h-4" />
              {busy ? "Fetching & Inspecting..." : "Fetch & Import URL"}
            </button>
          </form>

          {statusMessage && (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
              {statusMessage}
            </div>
          )}

          {/* Imported Pages List */}
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="text-xs font-semibold text-zinc-500">
              Imported Campaign Targets ({landingPages.length})
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {landingPages.map((lp) => (
                <div
                  key={lp.id}
                  onClick={() => setSelectedPage(lp)}
                  className={`p-2.5 rounded-lg border text-xs cursor-pointer flex items-center justify-between gap-2 ${
                    current?.id === lp.id
                      ? "border-emerald-500 bg-emerald-500/5"
                      : "border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  <div className="truncate">
                    <div className="font-medium truncate">{lp.title}</div>
                    <div className="text-[11px] text-zinc-500 font-mono truncate">
                      {lp.published_url || `/landing/${lp.slug}`}
                    </div>
                  </div>
                  <StatusBadge status={lp.status} />
                </div>
              ))}
              {landingPages.length === 0 && (
                <div className="text-xs text-zinc-500 py-4 text-center">
                  No landing pages imported yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Inspected Target Details */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          {current ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold truncate">{current.title}</h3>
                  <a
                    href={current.published_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-mono hover:underline"
                  >
                    {current.published_url}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDeepInspect(current.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Deep Inspect via Admin Browser
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {(["overview", "pixels", "seo", "content"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      activeTab === tab
                        ? "bg-emerald-600 text-white"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === "overview" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60">
                    <div className="text-zinc-500">Detected Pixel IDs</div>
                    <div className="font-mono font-semibold mt-1">
                      {checkoutMeta.detected_pixel_ids?.join(", ") || "None detected"}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60">
                    <div className="text-zinc-500">Detected Prices</div>
                    <div className="font-mono font-semibold mt-1">
                      {checkoutMeta.detected_prices?.join(", ") || "None detected"}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60">
                    <div className="text-zinc-500">Fetch Status</div>
                    <div className="font-mono font-semibold mt-1">
                      {checkoutMeta.fetch_status || "ok"}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "pixels" && (
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-500" />
                    Detected Meta Pixel IDs & Events
                  </div>
                  <pre className="font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(
                      {
                        pixel_ids: checkoutMeta.detected_pixel_ids || [],
                        events: checkoutMeta.detected_events || [],
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}

              {activeTab === "seo" && (
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                  <div className="font-semibold">Extracted SEO & OpenGraph Metadata</div>
                  <pre className="font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(current.seo_config, null, 2)}
                  </pre>
                </div>
              )}

              {activeTab === "content" && (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
                  <div className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 text-[11px] text-zinc-500 flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800">
                    <Eye className="w-3.5 h-3.5" /> Extracted Page Summary
                  </div>
                  <div
                    className="p-4 max-h-[380px] overflow-y-auto text-zinc-800 dark:text-zinc-200"
                    dangerouslySetInnerHTML={{ __html: current.blocks_html }}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="py-16 text-center text-xs text-zinc-500">
              Enter a <span className="font-mono">kothakoli.com.bd</span> URL on the left and click &ldquo;Fetch & Import URL&rdquo; to inspect it for your Meta ad campaigns.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

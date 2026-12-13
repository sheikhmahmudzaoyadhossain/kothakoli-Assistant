"use client";

import React, { useState } from "react";
import { Globe, Sparkles, Eye } from "lucide-react";
import type { LandingPage, Language, ModuleMode, SyncedProduct } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { ModuleHeaderBar, StatusBadge } from "./StatusBadge";

export function LandingStudioPanel({
  lang,
  mode,
  onToggleMode,
  products,
  landingPages,
  onRefresh,
}: {
  lang: Language;
  mode: ModuleMode;
  onToggleMode: () => void;
  products: SyncedProduct[];
  landingPages: LandingPage[];
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [themeStyle, setThemeStyle] = useState("modern-emerald");
  const [goal, setGoal] = useState("High-converting COD offer for Dhaka & Nationwide");
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<"blocks" | "products" | "checkout" | "seo">("blocks");
  const [previewPage, setPreviewPage] = useState<LandingPage | null>(landingPages[0] || null);

  function toggleProduct(id: string) {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleGenerate() {
    setBusy(true);
    try {
      const res = await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          productIds: selectedProductIds,
          themeStyle,
          campaignGoal: goal,
        }),
      });
      const json = (await res.json()) as { landingPage?: LandingPage };
      if (json.landingPage) setPreviewPage(json.landingPage);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish(id: string) {
    setBusy(true);
    try {
      await fetch("/api/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish", landingPageId: id }),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  const current = previewPage || landingPages[0] || null;

  return (
    <div className="space-y-6">
      <ModuleHeaderBar
        title={t.nav.landingStudio}
        description={t.modules.landingDesc}
        mode={mode}
        onToggleMode={onToggleMode}
        onRunNow={handleGenerate}
        running={busy}
        lang={lang}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Generator Config */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            1. Select Factory Products
          </h2>
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {products.map((p) => (
              <label
                key={p.id}
                className="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs cursor-pointer hover:border-emerald-500/40"
              >
                <input
                  type="checkbox"
                  checked={selectedProductIds.includes(p.id)}
                  onChange={() => toggleProduct(p.id)}
                  className="accent-emerald-600"
                />
                <span className="truncate flex-1">{p.title}</span>
                <span className="font-mono text-zinc-500">৳{p.sale_price ?? p.price}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-500">Theme Style</label>
            <select
              value={themeStyle}
              onChange={(e) => setThemeStyle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            >
              <option value="modern-emerald">Modern Emerald (Kothakoli Signature)</option>
              <option value="luxury-gold">Luxury Islamic Calligraphy Gold</option>
              <option value="corporate-slate">Corporate Banner & Festoon Slate</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-500">Campaign Goal</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent"
            />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Generate Landing Page
          </button>

          {/* Saved Pages List */}
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="text-xs font-semibold text-zinc-500">Generated Pages</div>
            {landingPages.map((lp) => (
              <div
                key={lp.id}
                onClick={() => setPreviewPage(lp)}
                className={`p-2.5 rounded-lg border text-xs cursor-pointer flex items-center justify-between gap-2 ${
                  current?.id === lp.id
                    ? "border-emerald-500 bg-emerald-500/5"
                    : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                <div className="truncate">
                  <div className="font-medium truncate">{lp.title}</div>
                  <div className="text-[11px] text-zinc-500 font-mono">/landing/{lp.slug}</div>
                </div>
                <StatusBadge status={lp.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: 4-Tab Builder Preview & Direct Publish */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          {current ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-sm font-semibold">{current.title}</h3>
                  <div className="text-xs text-zinc-500 font-mono">{current.published_url}</div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handlePublish(current.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Publish to kothakoli.com.bd
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {(["blocks", "products", "checkout", "seo"] as const).map((tab) => (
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

              {activeTab === "blocks" && (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white">
                  <div className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-950 text-[11px] text-zinc-500 flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800">
                    <Eye className="w-3.5 h-3.5" /> Live Blocks Preview
                  </div>
                  <div
                    className="p-4 max-h-[420px] overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: current.blocks_html }}
                  />
                </div>
              )}

              {activeTab === "products" && (
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                  <div className="font-semibold">Linked Product IDs</div>
                  <pre className="font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(current.product_ids, null, 2)}
                  </pre>
                </div>
              )}

              {activeTab === "checkout" && (
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                  <div className="font-semibold">COD & Delivery Configuration</div>
                  <pre className="font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(current.checkout_config, null, 2)}
                  </pre>
                </div>
              )}

              {activeTab === "seo" && (
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                  <div className="font-semibold">SEO & OpenGraph Metadata</div>
                  <pre className="font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(current.seo_config, null, 2)}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <div className="py-16 text-center text-xs text-zinc-500">
              Select products and click &ldquo;Generate Landing Page&rdquo; to preview Blocks, Products, Checkout & SEO.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

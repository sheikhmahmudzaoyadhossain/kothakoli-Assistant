"use client";

import React, { useState } from "react";
import { CheckCircle2, Plus, RefreshCw, Sparkles } from "lucide-react";
import type { Language, ModuleMode, SyncedProduct } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { ModuleHeaderBar, StatusBadge } from "./StatusBadge";

const CATEGORIES = ["All", "Wall Frames", "Wall Clocks", "Banners", "Festoons"];

export function WebsiteSyncPanel({
  lang,
  mode,
  onToggleMode,
  products,
  onRefresh,
}: {
  lang: Language;
  mode: ModuleMode;
  onToggleMode: () => void;
  products: SyncedProduct[];
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [category, setCategory] = useState("All");
  const [busy, setBusy] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Wall Frames");
  const [newPrice, setNewPrice] = useState("1250");
  const [newDesc, setNewDesc] = useState("");

  const filtered =
    category === "All" ? products : products.filter((p) => p.category === category);

  async function callProductsApi(payload: Record<string, unknown>) {
    setBusy(true);
    try {
      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await callProductsApi({
      action: "create_product",
      product: {
        title: newTitle,
        category: newCategory,
        price: Number(newPrice || 0),
        description: newDesc,
      },
    });
    setNewTitle("");
    setNewDesc("");
    setShowCreate(false);
  }

  return (
    <div className="space-y-6">
      <ModuleHeaderBar
        title={t.nav.websiteSync}
        description={t.modules.websiteDesc}
        mode={mode}
        onToggleMode={onToggleMode}
        onRunNow={() => callProductsApi({ action: "audit_all" })}
        running={busy}
        lang={lang}
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                category === cat
                  ? "bg-emerald-600 text-white border-emerald-500"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => callProductsApi({ action: "sync_catalog" })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-500/50 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Admin Catalog
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => callProductsApi({ action: "audit_all" })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Audit & Fix
          </button>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Product
          </button>
        </div>
      </div>

      {/* Create Product Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateProduct}
          className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Product Title (e.g., Calligraphy Frame)"
            className="md:col-span-2 px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent"
            required
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          >
            {CATEGORIES.filter((c) => c !== "All").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Price (BDT)"
            className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Optional description (leave blank to auto-generate via AI Audit)"
            className="md:col-span-3 px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent"
            rows={2}
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            Create & Queue Push
          </button>
        </form>
      )}

      {/* Product Cards with Side-by-Side Suggested Fix */}
      <div className="space-y-4">
        {filtered.map((p) => {
          const hasFix =
            p.audit_status === "warning" &&
            p.suggested_fix &&
            Object.keys(p.suggested_fix).length > 0;
          return (
            <div
              key={p.id}
              className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                      {p.external_id || "LOCAL"}
                    </span>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {p.title}
                    </h3>
                    <StatusBadge status={p.audit_status} />
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    {p.category} • ৳{p.sale_price ?? p.price}
                    {p.sale_price ? ` (Regular ৳${p.price})` : ""} • Stock: {p.stock_status}
                  </div>
                </div>

                {hasFix && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => callProductsApi({ action: "approve_fix", productId: p.id })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.controls.approvePush}
                  </button>
                )}
              </div>

              {p.audit_issues && p.audit_issues.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {p.audit_issues.map((issue) => (
                    <span
                      key={issue}
                      className="text-[11px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                    >
                      ⚠ {issue}
                    </span>
                  ))}
                </div>
              )}

              {hasFix && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-zinc-200/70 dark:border-zinc-800/70 text-xs">
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
                    <div className="font-semibold text-zinc-500 mb-1">Current Website State</div>
                    <p className="text-zinc-600 dark:text-zinc-400">
                      {p.description || "(Empty description)"}
                    </p>
                    <div className="mt-2 text-[11px] text-zinc-500">
                      SEO Title: {p.seo_title || "(Missing)"}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/30">
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                      AI Suggested Fix (Bangla + English)
                    </div>
                    <p className="text-zinc-800 dark:text-zinc-200">
                      {p.suggested_fix.description || p.description}
                    </p>
                    <div className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                      SEO Title: {p.suggested_fix.seo_title || p.seo_title}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

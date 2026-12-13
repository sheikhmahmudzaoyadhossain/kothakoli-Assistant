"use client";

import React, { useState } from "react";
import { Activity, ShieldAlert, Sparkles } from "lucide-react";
import type { Language, ModuleMode, SyncedProduct } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { ModuleHeaderBar, StatusBadge } from "./StatusBadge";

interface PixelResult {
  url: string;
  pixelDetected: boolean;
  eventStatus: Record<string, boolean>;
  missingEvents: string[];
}

interface CampaignPlan {
  campaign_name: string;
  status: "PAUSED";
  daily_budget_usd: number;
  objective: string;
  audiences: string[];
  ad_variations: Array<{ headline: string; primary_text: string; cta: string }>;
}

export function PixelAdsPanel({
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
  const [targetUrl, setTargetUrl] = useState("https://kothakoli.com.bd/");
  const [pixelResult, setPixelResult] = useState<PixelResult | null>(null);
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [budget, setBudget] = useState(10);
  const [plan, setPlan] = useState<CampaignPlan | null>(null);
  const [busy, setBusy] = useState(false);

  async function runPixelAudit() {
    setBusy(true);
    try {
      const res = await fetch("/api/pixel-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "audit_pixel", targetUrl }),
      });
      const json = (await res.json()) as PixelResult;
      setPixelResult(json);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function buildPausedCampaign() {
    setBusy(true);
    try {
      const res = await fetch("/api/pixel-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "build_campaign",
          productId: productId || products[0]?.id,
          dailyBudgetUsd: budget,
        }),
      });
      const json = (await res.json()) as { plan?: CampaignPlan };
      if (json.plan) setPlan(json.plan);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <ModuleHeaderBar
        title={t.nav.pixelAds}
        description={t.modules.pixelDesc}
        mode={mode}
        onToggleMode={onToggleMode}
        onRunNow={runPixelAudit}
        running={busy}
        lang={lang}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pixel Event Diagnostics */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold">Meta Pixel & CAPI Event Inspector</h2>
          </div>

          <div className="flex gap-2">
            <input
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent font-mono"
            />
            <button
              type="button"
              disabled={busy}
              onClick={runPixelAudit}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
            >
              Inspect
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"].map(
              (evt) => {
                const ok = pixelResult?.eventStatus?.[evt];
                return (
                  <div
                    key={evt}
                    className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex items-center justify-between"
                  >
                    <span className="text-xs font-mono">{evt}</span>
                    {pixelResult ? (
                      <StatusBadge status={ok ? "ACTIVE" : "WARNING"} />
                    ) : (
                      <StatusBadge status="PENDING" />
                    )}
                  </div>
                );
              }
            )}
          </div>
        </div>

        {/* Safe PAUSED Ad Campaign Builder */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <h2 className="text-sm font-semibold">Safe Ad Campaign Builder</h2>
            </div>
            <StatusBadge status="PAUSED" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs">
              <span className="text-zinc-500">Budget ($5–$20):</span>
              <input
                type="number"
                min={5}
                max={20}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-16 bg-transparent font-mono font-semibold outline-none"
              />
              <span>/day</span>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={buildPausedCampaign}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Create PAUSED Campaign Draft
          </button>

          {plan && (
            <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{plan.campaign_name}</span>
                <StatusBadge status={plan.status} />
              </div>
              <div className="text-zinc-500">
                Objective: {plan.objective} • Daily Budget: ${plan.daily_budget_usd}/day
              </div>
              <div className="space-y-1 pt-1">
                <div className="font-semibold text-zinc-400">Audiences:</div>
                {plan.audiences.map((a) => (
                  <div key={a} className="text-[11px]">
                    • {a}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

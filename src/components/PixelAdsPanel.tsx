"use client";

import React, { useEffect, useState } from "react";
import { Activity, ShieldCheck, AlertTriangle, Save } from "lucide-react";
import type { LandingPage, Language, SystemSetting } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { StatusBadge } from "./StatusBadge";

interface PixelResult {
  url: string;
  pixelDetected: boolean;
  pixelIds: string[];
  eventStatus: Record<string, boolean>;
  missingEvents: string[];
}

const GUARD_RULES = [
  {
    key: "guard_rate_limit_clicks",
    label: "Block Rapid Repeat Clicks (Anti-Click-Farm)",
    desc: "Ignore duplicate AddToCart / InitiateCheckout fires within 5 seconds from the same session.",
  },
  {
    key: "guard_bd_phone_validation",
    label: "Strict BD Phone Format (01[3-9]XXXXXXXX)",
    desc: "Only fire Purchase / Lead pixel events when a valid 11-digit Bangladeshi mobile number is submitted.",
  },
  {
    key: "guard_honeypot_field",
    label: "Hidden Honeypot Bot Trap",
    desc: "Suppress pixel firing if hidden checkout trap fields are auto-filled by scraper/spam bots.",
  },
  {
    key: "guard_capi_dedup",
    label: "Pixel + CAPI Event Deduplication (event_id)",
    desc: "Attach unique event_id to browser Pixel and server CAPI events to prevent inflated ROAS.",
  },
  {
    key: "guard_bot_ua_filter",
    label: "Filter Headless / Datacenter Bot User-Agents",
    desc: "Prevent headless browsers and known crawler UAs from triggering PageView/ViewContent.",
  },
];

export function PixelAdsPanel({
  lang,
  landingPages,
  settings,
  initialUrl,
  onRefresh,
}: {
  lang: Language;
  landingPages: LandingPage[];
  settings: SystemSetting[];
  initialUrl?: string;
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [targetUrl, setTargetUrl] = useState(
    initialUrl || landingPages[0]?.published_url || "https://kothakoli.com.bd/"
  );
  const [pixelResult, setPixelResult] = useState<PixelResult | null>(null);
  const [guardState, setGuardState] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (initialUrl) setTargetUrl(initialUrl);
  }, [initialUrl]);

  useEffect(() => {
    const next: Record<string, boolean> = {};
    for (const r of GUARD_RULES) {
      const found = settings.find((s) => s.key === r.key);
      next[r.key] = found ? found.value === "true" : true;
    }
    setGuardState(next);
  }, [settings]);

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

  async function saveGuardSettings() {
    setBusy(true);
    setSavedMsg("");
    try {
      await fetch("/api/pixel-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_guard", guardSettings: guardState }),
      });
      setSavedMsg("Fake Traffic Guard rules saved to Supabase.");
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {t.nav.pixelGuard}
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t.modules.pixelDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Meta Pixel Inspector */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold">Meta Pixel & Event Health Check</h2>
          </div>

          <div className="space-y-2">
            {landingPages.length > 0 && (
              <select
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              >
                {landingPages.map((lp) => (
                  <option key={lp.id} value={lp.published_url}>
                    {lp.title} — {lp.published_url}
                  </option>
                ))}
              </select>
            )}
            <div className="flex gap-2">
              <input
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent font-mono"
                placeholder="https://kothakoli.com.bd/..."
              />
              <button
                type="button"
                disabled={busy}
                onClick={runPixelAudit}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                {busy ? "Checking..." : "Verify Pixel"}
              </button>
            </div>
          </div>

          {pixelResult && !pixelResult.pixelDetected && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                No Meta Pixel base script (<code className="font-mono">fbevents.js</code> /{" "}
                <code className="font-mono">fbq</code>) found in the HTML of this page.
              </span>
            </div>
          )}

          {pixelResult && pixelResult.pixelIds.length > 0 && (
            <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
              Detected Pixel ID(s): {pixelResult.pixelIds.join(", ")}
            </div>
          )}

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

        {/* Fake Traffic & Anti-Bot Guard */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <h2 className="text-sm font-semibold">Fake Traffic & Anti-Bot Guard</h2>
            </div>
            <StatusBadge status="ACTIVE" />
          </div>

          <div className="space-y-2.5">
            {GUARD_RULES.map((rule) => (
              <label
                key={rule.key}
                className="flex items-start gap-3 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 cursor-pointer hover:border-emerald-500/40"
              >
                <input
                  type="checkbox"
                  checked={Boolean(guardState[rule.key])}
                  onChange={(e) =>
                    setGuardState((prev) => ({ ...prev, [rule.key]: e.target.checked }))
                  }
                  className="mt-0.5 accent-emerald-600"
                />
                <div className="text-xs">
                  <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {rule.label}
                  </div>
                  <div className="text-zinc-500 mt-0.5">{rule.desc}</div>
                </div>
              </label>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-emerald-600 dark:text-emerald-400">{savedMsg}</span>
            <button
              type="button"
              disabled={busy}
              onClick={saveGuardSettings}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Guard Rules
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

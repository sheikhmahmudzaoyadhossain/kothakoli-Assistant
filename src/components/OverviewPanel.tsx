"use client";

import React from "react";
import { LayoutTemplate, Activity, Share2, Terminal, ArrowUpRight } from "lucide-react";
import type { ActivityLog, LandingPage, Language, SocialPost } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { StatusBadge } from "./StatusBadge";

export function OverviewPanel({
  lang,
  landingPages,
  socialPosts,
  logs,
  onNavigate,
}: {
  lang: Language;
  landingPages: LandingPage[];
  socialPosts: SocialPost[];
  logs: ActivityLog[];
  onNavigate: (tab: string) => void;
}) {
  const t = getText(lang);
  const pixelVerifiedCount = landingPages.filter((lp) => {
    const cfg = (lp.checkout_config || {}) as { detected_pixel_ids?: string[] };
    return (cfg.detected_pixel_ids?.length || 0) > 0;
  }).length;

  const kpis = [
    {
      label: t.kpis.landingPages,
      value: landingPages.length,
      sub: "kothakoli.com.bd URLs",
      icon: LayoutTemplate,
      tab: "landing",
    },
    {
      label: t.kpis.pixelHealthy,
      value: pixelVerifiedCount,
      sub: `${landingPages.length ? Math.round((pixelVerifiedCount / landingPages.length) * 100) : 0}% with Pixel ID`,
      icon: Activity,
      tab: "pixel",
    },
    {
      label: t.kpis.socialPosts,
      value: socialPosts.length,
      sub: "KothakoliArtbd",
      icon: Share2,
      tab: "meta",
    },
    {
      label: t.kpis.recentLogs,
      value: logs.length,
      sub: "Cloud audit trail",
      icon: Terminal,
      tab: "overview",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {t.nav.overview}
            </h1>
            <StatusBadge status="ACTIVE" />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.modules.overviewDesc}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            + Add Landing Page
          </button>
          <button
            type="button"
            onClick={() => onNavigate("pixel")}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer"
          >
            Check Pixel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.tab)}
              className="text-left p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-emerald-500/50 transition cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-zinc-400 group-hover:text-emerald-500 transition" />
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-2">
                {kpi.value}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center justify-between">
                <span>{kpi.sub}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition text-emerald-500" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
          Recent Activity
        </h2>
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {logs.slice(0, 12).map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between gap-3 p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/70 text-xs"
            >
              <div className="flex items-start gap-2.5">
                <StatusBadge status={log.level} />
                <div>
                  <span className="font-mono text-[11px] text-zinc-500 mr-2">
                    [{log.module}]
                  </span>
                  <span className="text-zinc-800 dark:text-zinc-200">{log.message}</span>
                </div>
              </div>
              <span className="text-[11px] text-zinc-400 shrink-0">
                {new Date(log.created_at).toLocaleTimeString()}
              </span>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="text-xs text-zinc-500 py-6 text-center">
              No activity logs yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

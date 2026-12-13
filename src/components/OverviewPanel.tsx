"use client";

import React from "react";
import {
  Package,
  LayoutTemplate,
  Activity,
  ListChecks,
  Share2,
  Zap,
  Shield,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import type {
  ActivityLog,
  AutomationTask,
  LandingPage,
  Language,
  ModuleMode,
  SocialPost,
  SyncedProduct,
} from "@/lib/types";
import { getText } from "@/lib/i18n";
import { StatusBadge } from "./StatusBadge";

export function OverviewPanel({
  lang,
  globalMode,
  onToggleGlobalMode,
  products,
  landingPages,
  socialPosts,
  tasks,
  logs,
  onNavigate,
  onQuickAction,
}: {
  lang: Language;
  globalMode: ModuleMode;
  onToggleGlobalMode: () => void;
  products: SyncedProduct[];
  landingPages: LandingPage[];
  socialPosts: SocialPost[];
  tasks: AutomationTask[];
  logs: ActivityLog[];
  onNavigate: (tab: string) => void;
  onQuickAction: (action: string) => void;
}) {
  const t = getText(lang);
  const pendingTasks = tasks.filter((x) => x.status === "pending" || x.status === "running").length;
  const healthyProducts = products.filter(
    (p) => p.audit_status === "healthy" || p.audit_status === "fixed"
  ).length;
  const pixelHealthPct =
    products.length > 0 ? Math.round((healthyProducts / products.length) * 100) : 100;

  const kpis = [
    {
      label: t.kpis.syncedProducts,
      value: products.length,
      sub: `${healthyProducts} healthy / fixed`,
      icon: Package,
      tab: "website",
    },
    {
      label: t.kpis.landingPages,
      value: landingPages.length,
      sub: `${landingPages.filter((p) => p.status === "published").length} live`,
      icon: LayoutTemplate,
      tab: "landing",
    },
    {
      label: t.kpis.pixelHealth,
      value: `${pixelHealthPct}%`,
      sub: "Catalog & Pixel Readiness",
      icon: Activity,
      tab: "pixel",
    },
    {
      label: t.kpis.pendingTasks,
      value: pendingTasks,
      sub: `${tasks.length} total tasks`,
      icon: ListChecks,
      tab: "queue",
    },
    {
      label: t.kpis.dailyPosts,
      value: socialPosts.length,
      sub: "KothakoliArtbd",
      icon: Share2,
      tab: "meta",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Global Master Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {t.nav.overview}
            </h1>
            <StatusBadge status={globalMode} />
            <StatusBadge status="ACTIVE" />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.modules.overviewDesc}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.controls.globalMode}
            </div>
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {globalMode === "auto" ? "Hands-Free Auto Execution" : "Approval-First Safe Mode"}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleGlobalMode}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              globalMode === "auto"
                ? "bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            {globalMode === "auto" ? <Zap className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
            {globalMode === "auto" ? t.controls.auto : t.controls.manual}
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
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

      {/* Quick Actions + System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => onQuickAction("sync_catalog")}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition cursor-pointer"
            >
              <span>Sync kothakoli.com.bd Catalog</span>
              <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
            </button>
            <button
              type="button"
              onClick={() => onQuickAction("audit_all")}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition cursor-pointer"
            >
              <span>Run AI SEO & Description Audit</span>
              <Zap className="w-3.5 h-3.5 text-amber-500" />
            </button>
            <button
              type="button"
              onClick={() => onQuickAction("audit_pixel")}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition cursor-pointer"
            >
              <span>Inspect Meta Pixel Events</span>
              <Activity className="w-3.5 h-3.5 text-sky-500" />
            </button>
          </div>
        </div>

        {/* Recent Activity Logs */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Live Telemetry & Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("queue")}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View full queue →
            </button>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {logs.slice(0, 8).map((log) => (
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
                No activity logs recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

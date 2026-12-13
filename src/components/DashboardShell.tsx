"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Globe,
  LayoutTemplate,
  Share2,
  Activity,
  ListChecks,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Languages,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import type {
  ActivityLog,
  AutomationTask,
  LandingPage,
  Language,
  ModuleMode,
  SocialPost,
  SyncedProduct,
  SystemSetting,
  ThemeMode,
} from "@/lib/types";
import { getText } from "@/lib/i18n";
import { OverviewPanel } from "./OverviewPanel";
import { WebsiteSyncPanel } from "./WebsiteSyncPanel";
import { LandingStudioPanel } from "./LandingStudioPanel";
import { MetaSuitePanel } from "./MetaSuitePanel";
import { PixelAdsPanel } from "./PixelAdsPanel";
import { TaskQueuePanel } from "./TaskQueuePanel";
import { SettingsVaultPanel } from "./SettingsVaultPanel";

interface DashboardResponse {
  setupRequired: boolean;
  error?: string;
  settings: SystemSetting[];
  products: SyncedProduct[];
  landingPages: LandingPage[];
  socialPosts: SocialPost[];
  tasks: AutomationTask[];
  logs: ActivityLog[];
}

export function DashboardShell({ initialTab = "overview" }: { initialTab?: string }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [lang, setLang] = useState<Language>("en");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardResponse>({
    setupRequired: false,
    settings: [],
    products: [],
    landingPages: [],
    socialPosts: [],
    tasks: [],
    logs: [],
  });

  const t = getText(lang);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      const json = (await res.json()) as DashboardResponse;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  function getSettingValue(key: string, fallback: string): string {
    return data.settings.find((s) => s.key === key)?.value || fallback;
  }

  async function toggleMode(key: string) {
    const current = getSettingValue(key, "manual") as ModuleMode;
    const next: ModuleMode = current === "auto" ? "manual" : "auto";
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        updates: [{ key, value: next, category: "automation", is_secret: false }],
      }),
    });
    await fetchDashboard();
  }

  async function handleQuickAction(action: string) {
    if (action === "sync_catalog" || action === "audit_all") {
      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
    } else if (action === "audit_pixel") {
      await fetch("/api/pixel-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "audit_pixel", targetUrl: "https://kothakoli.com.bd/" }),
      });
    }
    await fetchDashboard();
  }

  const navItems = [
    { id: "overview", label: t.nav.overview, icon: LayoutDashboard },
    { id: "website", label: t.nav.websiteSync, icon: Globe },
    { id: "landing", label: t.nav.landingStudio, icon: LayoutTemplate },
    { id: "meta", label: t.nav.metaSuite, icon: Share2 },
    { id: "pixel", label: t.nav.pixelAds, icon: Activity },
    { id: "queue", label: t.nav.taskQueue, icon: ListChecks },
    { id: "settings", label: t.nav.settings, icon: Settings, href: "/settings" },
  ];

  const globalMode = getSettingValue("global_mode", "manual") as ModuleMode;

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        {/* Left Collapsible Sidebar */}
        <aside
          className={`${
            collapsed ? "w-[72px]" : "w-64"
          } shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 flex flex-col transition-all duration-200`}
        >
          <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  {t.brand}
                </div>
                <div className="text-[10px] text-zinc-500 truncate">{t.brandSub}</div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
              aria-label="Toggle Sidebar"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 p-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const cls = `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 border border-transparent"
              }`;

              if (item.href && initialTab !== "settings") {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={cls}
                    title={item.label}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cls}
                  title={item.label}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {!collapsed && (
            <div className="p-3 m-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-[11px] space-y-1">
              <div className="font-semibold text-zinc-700 dark:text-zinc-300">
                {t.controls.workerOnline}
              </div>
              <div className="text-zinc-500 font-mono">CDP: localhost:9222</div>
              <Link
                href="/settings"
                className="inline-block text-emerald-600 dark:text-emerald-400 hover:underline pt-1"
              >
                Configure Vault →
              </Link>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="h-14 px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/50 backdrop-blur flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
              <span>kothakoli.com.bd</span>
              <span>•</span>
              <span>KothakoliArtbd</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchDashboard}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Sync
              </button>

              <button
                type="button"
                onClick={() => setLang((l) => (l === "en" ? "bn" : "en"))}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" />
                {lang === "en" ? "EN / বাংলা" : "বাংলা / EN"}
              </button>

              <button
                type="button"
                onClick={() => setTheme((th) => (th === "dark" ? "light" : "dark"))}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    {t.controls.lightMode}
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-500" />
                    {t.controls.darkMode}
                  </>
                )}
              </button>
            </div>
          </header>

          <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
            {data.setupRequired && (
              <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <div>
                  <div className="font-semibold">Supabase Schema Setup Required</div>
                  <p className="mt-1 opacity-90">
                    The tables in <code className="font-mono">supabase/schema.sql</code> are not yet created in{" "}
                    <code className="font-mono">dgszvegpqsugrjahxfij.supabase.co</code>. Run{" "}
                    <code className="font-mono">supabase/schema.sql</code> in your Supabase SQL Editor, then click Sync.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "overview" && (
              <OverviewPanel
                lang={lang}
                globalMode={globalMode}
                onToggleGlobalMode={() => toggleMode("global_mode")}
                products={data.products}
                landingPages={data.landingPages}
                socialPosts={data.socialPosts}
                tasks={data.tasks}
                logs={data.logs}
                onNavigate={setActiveTab}
                onQuickAction={handleQuickAction}
              />
            )}

            {activeTab === "website" && (
              <WebsiteSyncPanel
                lang={lang}
                mode={getSettingValue("module_website_sync_mode", "manual") as ModuleMode}
                onToggleMode={() => toggleMode("module_website_sync_mode")}
                products={data.products}
                onRefresh={fetchDashboard}
              />
            )}

            {activeTab === "landing" && (
              <LandingStudioPanel
                lang={lang}
                mode={getSettingValue("module_landing_studio_mode", "manual") as ModuleMode}
                onToggleMode={() => toggleMode("module_landing_studio_mode")}
                products={data.products}
                landingPages={data.landingPages}
                onRefresh={fetchDashboard}
              />
            )}

            {activeTab === "meta" && (
              <MetaSuitePanel
                lang={lang}
                mode={getSettingValue("module_meta_suite_mode", "manual") as ModuleMode}
                onToggleMode={() => toggleMode("module_meta_suite_mode")}
                products={data.products}
                socialPosts={data.socialPosts}
                onRefresh={fetchDashboard}
              />
            )}

            {activeTab === "pixel" && (
              <PixelAdsPanel
                lang={lang}
                mode={getSettingValue("module_pixel_ads_mode", "manual") as ModuleMode}
                onToggleMode={() => toggleMode("module_pixel_ads_mode")}
                products={data.products}
                onRefresh={fetchDashboard}
              />
            )}

            {activeTab === "queue" && (
              <TaskQueuePanel
                lang={lang}
                tasks={data.tasks}
                logs={data.logs}
                onRefresh={fetchDashboard}
              />
            )}

            {activeTab === "settings" && (
              <SettingsVaultPanel
                lang={lang}
                settings={data.settings}
                onRefresh={fetchDashboard}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

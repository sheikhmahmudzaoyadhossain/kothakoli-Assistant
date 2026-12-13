"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  LayoutTemplate,
  Share2,
  Activity,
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
  LandingPage,
  Language,
  SocialPost,
  SystemSetting,
  ThemeMode,
} from "@/lib/types";
import { getText } from "@/lib/i18n";
import { OverviewPanel } from "./OverviewPanel";
import { LandingStudioPanel } from "./LandingStudioPanel";
import { MetaSuitePanel } from "./MetaSuitePanel";
import { PixelAdsPanel } from "./PixelAdsPanel";
import { SettingsVaultPanel } from "./SettingsVaultPanel";

interface DashboardResponse {
  setupRequired: boolean;
  error?: string;
  settings: SystemSetting[];
  landingPages: LandingPage[];
  socialPosts: SocialPost[];
  logs: ActivityLog[];
}

export function DashboardShell({ initialTab = "overview" }: { initialTab?: string }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [lang, setLang] = useState<Language>("en");
  const [loading, setLoading] = useState(true);
  const [selectedUrl, setSelectedUrl] = useState<string | undefined>();
  const [selectedTitle, setSelectedTitle] = useState<string | undefined>();
  const [data, setData] = useState<DashboardResponse>({
    setupRequired: false,
    settings: [],
    landingPages: [],
    socialPosts: [],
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

  const navItems = [
    { id: "overview", label: t.nav.overview, icon: LayoutDashboard },
    { id: "landing", label: t.nav.landingPages, icon: LayoutTemplate },
    { id: "meta", label: t.nav.metaSuite, icon: Share2 },
    { id: "pixel", label: t.nav.pixelGuard, icon: Activity },
    { id: "settings", label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <aside
          className={`${
            collapsed ? "w-[72px]" : "w-60"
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
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 border border-transparent"
                  }`}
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
                100% Cloud Mode
              </div>
              <div className="text-zinc-500">Supabase + Cloudflare</div>
            </div>
          )}
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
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
                Refresh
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

          <main className="flex-1 p-6 max-w-6xl w-full mx-auto space-y-6">
            {data.setupRequired && (
              <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <div>
                  <div className="font-semibold">Supabase Schema Setup Required</div>
                  <p className="mt-1 opacity-90">
                    Run <code className="font-mono">supabase/schema.sql</code> in your Supabase SQL Editor, then click Refresh.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "overview" && (
              <OverviewPanel
                lang={lang}
                landingPages={data.landingPages}
                socialPosts={data.socialPosts}
                logs={data.logs}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === "landing" && (
              <LandingStudioPanel
                lang={lang}
                landingPages={data.landingPages}
                onRefresh={fetchDashboard}
                onSelectForMeta={(url, title) => {
                  setSelectedUrl(url);
                  setSelectedTitle(title);
                  setActiveTab("meta");
                }}
                onSelectForPixel={(url) => {
                  setSelectedUrl(url);
                  setActiveTab("pixel");
                }}
              />
            )}

            {activeTab === "meta" && (
              <MetaSuitePanel
                lang={lang}
                landingPages={data.landingPages}
                socialPosts={data.socialPosts}
                initialUrl={selectedUrl}
                initialTitle={selectedTitle}
                onRefresh={fetchDashboard}
              />
            )}

            {activeTab === "pixel" && (
              <PixelAdsPanel
                lang={lang}
                landingPages={data.landingPages}
                settings={data.settings}
                initialUrl={selectedUrl}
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

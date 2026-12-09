"use client";

import { useEffect, useState } from "react";
import {
  CheckSquare,
  Database,
  Link2,
  Palette,
  Users,
} from "lucide-react";
import { Header } from "@/components/Header";
import { RoadmapModule } from "@/components/RoadmapModule";
import { AdStudioModule } from "@/components/AdStudioModule";
import { PixelUtmModule } from "@/components/PixelUtmModule";
import { AudienceCalcModule } from "@/components/AudienceCalcModule";
import { SettingsModal } from "@/components/SettingsModal";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";
import type { LandingPage, SavedAdCopy, SetupStep } from "@/lib/supabase";
import { supabase } from "@/lib/supabase";
import { DEFAULT_LANDING_PAGES, DEFAULT_SETUP_STEPS } from "@/lib/templates";

type ActiveTab = "roadmap" | "studio" | "pixel" | "audience";

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("roadmap");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [dbReady, setDbReady] = useState(true);
  const [steps, setSteps] = useState<SetupStep[]>(DEFAULT_SETUP_STEPS);
  const [savedCopies, setSavedCopies] = useState<SavedAdCopy[]>([]);
  const [landingPages, setLandingPages] = useState<LandingPage[]>(
    DEFAULT_LANDING_PAGES
  );
  const [settings, setSettings] = useState<Record<string, string>>({
    gemini_api_key: "",
    bdt_exchange_rate: "122",
    meta_pixel_id: "",
    ad_account_id: "",
  });

  // Restore theme & language preferences
  useEffect(() => {
    const savedTheme = localStorage.getItem("kothakoli_theme");
    const isDark = savedTheme === "dark";
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);

    const savedLang = localStorage.getItem("kothakoli_lang");
    if (savedLang === "bn" || savedLang === "en") {
      setLang(savedLang);
    }
  }, []);

  // Load data from Supabase (with local fallback if tables not migrated yet)
  useEffect(() => {
    async function loadAll() {
      const [stepsRes, copiesRes, pagesRes, settingsRes] = await Promise.all([
        supabase
          .from("setup_steps")
          .select("*")
          .order("step_number", { ascending: true }),
        supabase
          .from("saved_ad_copies")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("landing_pages")
          .select("*")
          .order("created_at", { ascending: true }),
        fetch("/api/settings").then((r) => r.json()).catch(() => ({ dbReady: false })),
      ]);

      if (stepsRes.error || copiesRes.error || pagesRes.error) {
        setDbReady(false);
        const localSteps = localStorage.getItem("kothakoli_steps");
        if (localSteps) setSteps(JSON.parse(localSteps));
        const localCopies = localStorage.getItem("kothakoli_copies");
        if (localCopies) setSavedCopies(JSON.parse(localCopies));
        const localPages = localStorage.getItem("kothakoli_pages");
        if (localPages) setLandingPages(JSON.parse(localPages));
        const localSettings = localStorage.getItem("kothakoli_settings");
        if (localSettings) setSettings(JSON.parse(localSettings));
      } else {
        setDbReady(true);
        if (stepsRes.data && stepsRes.data.length > 0) {
          setSteps(stepsRes.data as SetupStep[]);
        }
        if (copiesRes.data) {
          setSavedCopies(copiesRes.data as SavedAdCopy[]);
        }
        if (pagesRes.data && pagesRes.data.length > 0) {
          setLandingPages(pagesRes.data as LandingPage[]);
        }
        if (settingsRes?.settings) {
          setSettings((prev) => ({ ...prev, ...settingsRes.settings }));
        }
      }
    }
    loadAll();
  }, []);

  function toggleDark() {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("kothakoli_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  function toggleLang() {
    const next: Lang = lang === "en" ? "bn" : "en";
    setLang(next);
    localStorage.setItem("kothakoli_lang", next);
  }

  // Module A handlers
  async function handleToggleStepComplete(step: SetupStep) {
    const nextCompleted = !step.is_completed;
    const updated = steps.map((s) =>
      s.id === step.id ? { ...s, is_completed: nextCompleted } : s
    );
    setSteps(updated);

    if (dbReady) {
      await supabase
        .from("setup_steps")
        .update({
          is_completed: nextCompleted,
          updated_at: new Date().toISOString(),
        })
        .eq("id", step.id);
    } else {
      localStorage.setItem("kothakoli_steps", JSON.stringify(updated));
    }
  }

  async function handleToggleChecklistItem(step: SetupStep, itemId: string) {
    const nextItems = step.checklist_items.map((item) =>
      item.id === itemId ? { ...item, done: !item.done } : item
    );
    const allDone = nextItems.every((i) => i.done);
    const updated = steps.map((s) =>
      s.id === step.id
        ? { ...s, checklist_items: nextItems, is_completed: allDone }
        : s
    );
    setSteps(updated);

    if (dbReady) {
      await supabase
        .from("setup_steps")
        .update({
          checklist_items: nextItems,
          is_completed: allDone,
          updated_at: new Date().toISOString(),
        })
        .eq("id", step.id);
    } else {
      localStorage.setItem("kothakoli_steps", JSON.stringify(updated));
    }
  }

  async function handleSaveNotes(step: SetupStep, notes: string) {
    const updated = steps.map((s) =>
      s.id === step.id ? { ...s, user_notes: notes } : s
    );
    setSteps(updated);

    if (dbReady) {
      await supabase
        .from("setup_steps")
        .update({ user_notes: notes, updated_at: new Date().toISOString() })
        .eq("id", step.id);
    } else {
      localStorage.setItem("kothakoli_steps", JSON.stringify(updated));
    }
  }

  // Module B handlers
  async function handleSaveCopy(
    copy: Omit<SavedAdCopy, "id" | "created_at">
  ) {
    if (dbReady) {
      const { data } = await supabase
        .from("saved_ad_copies")
        .insert(copy)
        .select()
        .single();
      if (data) {
        setSavedCopies((prev) => [data as SavedAdCopy, ...prev]);
        return;
      }
    }
    const localItem: SavedAdCopy = {
      ...copy,
      id: `local-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    const next = [localItem, ...savedCopies];
    setSavedCopies(next);
    localStorage.setItem("kothakoli_copies", JSON.stringify(next));
  }

  async function handleDeleteCopy(id: string) {
    const next = savedCopies.filter((c) => c.id !== id);
    setSavedCopies(next);
    if (dbReady) {
      await supabase.from("saved_ad_copies").delete().eq("id", id);
    } else {
      localStorage.setItem("kothakoli_copies", JSON.stringify(next));
    }
  }

  // Module C handlers
  async function handleAddLandingPage(
    page: Omit<LandingPage, "id" | "created_at">
  ) {
    if (dbReady) {
      const { data } = await supabase
        .from("landing_pages")
        .insert(page)
        .select()
        .single();
      if (data) {
        setLandingPages((prev) => [...prev, data as LandingPage]);
        return;
      }
    }
    const localPage: LandingPage = {
      ...page,
      id: `lp-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    const next = [...landingPages, localPage];
    setLandingPages(next);
    localStorage.setItem("kothakoli_pages", JSON.stringify(next));
  }

  async function handleTogglePixelEvent(
    page: LandingPage,
    eventKey:
      | "pixel_pageview"
      | "pixel_viewcontent"
      | "pixel_addtocart"
      | "pixel_initiatecheckout"
      | "pixel_purchase"
  ) {
    const nextVal = !page[eventKey];
    const next = landingPages.map((p) =>
      p.id === page.id ? { ...p, [eventKey]: nextVal } : p
    );
    setLandingPages(next);
    if (dbReady) {
      await supabase
        .from("landing_pages")
        .update({ [eventKey]: nextVal })
        .eq("id", page.id);
    } else {
      localStorage.setItem("kothakoli_pages", JSON.stringify(next));
    }
  }

  async function handleDeleteLandingPage(id: string) {
    const next = landingPages.filter((p) => p.id !== id);
    setLandingPages(next);
    if (dbReady) {
      await supabase.from("landing_pages").delete().eq("id", id);
    } else {
      localStorage.setItem("kothakoli_pages", JSON.stringify(next));
    }
  }

  // Settings handler
  async function handleSaveSettings(updated: Record<string, string>) {
    setSettings((prev) => ({ ...prev, ...updated }));
    if (dbReady) {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: updated }),
      });
    } else {
      localStorage.setItem("kothakoli_settings", JSON.stringify(updated));
    }
  }

  const t = translations[lang];

  const navTabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "roadmap",
      label: t.tabs.roadmap,
      icon: <CheckSquare className="h-4 w-4" />,
    },
    {
      id: "studio",
      label: t.tabs.studio,
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: "pixel",
      label: t.tabs.pixel,
      icon: <Link2 className="h-4 w-4" />,
    },
    {
      id: "audience",
      label: t.tabs.audience,
      icon: <Users className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        lang={lang}
        onToggleLang={toggleLang}
        darkMode={darkMode}
        onToggleDark={toggleDark}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* DB Migration Notice if tables aren't created yet */}
        {!dbReady && (
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#A67C37]/40 bg-[var(--gold-soft)] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-accent)]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-accent)]">
                  {t.dbBannerTitle}
                </p>
                <p className="mt-0.5 text-xs text-[var(--ink-primary)]">
                  {t.dbBannerDesc}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Module Navigation Tabs */}
        <nav className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-1.5 shadow-sm">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 min-w-[150px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#1E1B18] text-[#FAF7F2] shadow-sm dark:bg-[#D4AF37] dark:text-[#121110]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--canvas-elevated)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Module */}
        {activeTab === "roadmap" && (
          <RoadmapModule
            lang={lang}
            steps={steps}
            onToggleStepComplete={handleToggleStepComplete}
            onToggleChecklistItem={handleToggleChecklistItem}
            onSaveNotes={handleSaveNotes}
          />
        )}

        {activeTab === "studio" && (
          <AdStudioModule
            lang={lang}
            geminiApiKey={settings.gemini_api_key}
            savedCopies={savedCopies}
            onSaveCopy={handleSaveCopy}
            onDeleteCopy={handleDeleteCopy}
          />
        )}

        {activeTab === "pixel" && (
          <PixelUtmModule
            lang={lang}
            pages={landingPages}
            onAddPage={handleAddLandingPage}
            onTogglePixelEvent={handleTogglePixelEvent}
            onDeletePage={handleDeleteLandingPage}
          />
        )}

        {activeTab === "audience" && (
          <AudienceCalcModule
            lang={lang}
            defaultExchangeRate={Number(settings.bdt_exchange_rate) || 122}
          />
        )}
      </main>

      {settingsOpen && (
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          lang={lang}
          settings={settings}
          onSaveSettings={handleSaveSettings}
        />
      )}
    </div>
  );
}

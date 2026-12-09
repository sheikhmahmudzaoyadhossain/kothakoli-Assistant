"use client";

import {
  ExternalLink,
  Frame,
  Globe,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onOpenSettings: () => void;
}

export function Header({
  lang,
  onToggleLang,
  darkMode,
  onToggleDark,
  onOpenSettings,
}: HeaderProps) {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--canvas-border)] bg-[var(--canvas-surface)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#A67C37]/40 bg-gradient-to-br from-[#F4EBD9] to-[#E8D7B7] text-[#7B5920] shadow-sm dark:from-[#2A2418] dark:to-[#1F1A12] dark:text-[#D4AF37]">
            <Frame className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h1 className="font-serif-gallery text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                {t.brandTitle}
              </h1>
              <span className="rounded-full border border-[#A67C37]/30 bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
                {t.brandSubtitle}
              </span>
            </div>
            <p className="hidden text-xs text-[var(--ink-secondary)] sm:block">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Actions & Quick Links */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://kothakoli.com.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--gold-accent)] hover:text-[var(--gold-accent)]"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--gold-accent)]" />
            <span>{t.visitWebsite}</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>

          <a
            href="https://www.facebook.com/KothakoliArtbd"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--gold-accent)] hover:text-[var(--gold-accent)]"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
            <span>{t.visitFacebook}</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>

          <div className="mx-1 hidden h-5 w-px bg-[var(--canvas-border)] sm:block" />

          {/* BN/EN Switcher */}
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--gold-accent)]"
            title="Switch Language (English / বাংলা)"
          >
            <span className={lang === "en" ? "text-[var(--gold-accent)]" : "opacity-60"}>
              EN
            </span>
            <span className="opacity-40">/</span>
            <span className={lang === "bn" ? "text-[var(--gold-accent)]" : "opacity-60"}>
              বাং
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDark}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--gold-accent)]"
            aria-label="Toggle Light/Dark Mode"
          >
            {darkMode ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span className="hidden md:inline">{t.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#7B5920]" />
                <span className="hidden md:inline">{t.darkMode}</span>
              </>
            )}
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E1B18] px-3 py-1.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#332E27] dark:bg-[#D4AF37] dark:text-[#121110] dark:hover:bg-[#e3be4a]"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.settings}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

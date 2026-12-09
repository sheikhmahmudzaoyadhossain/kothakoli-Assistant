"use client";

import { useState } from "react";
import { Check, KeyRound, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  settings: Record<string, string>;
  onSaveSettings: (updated: Record<string, string>) => Promise<void>;
}

export function SettingsModal({
  open,
  onClose,
  lang,
  settings,
  onSaveSettings,
}: SettingsModalProps) {
  const t = translations[lang].settingsModal;
  const [geminiKey, setGeminiKey] = useState(settings.gemini_api_key || "");
  const [exchangeRate, setExchangeRate] = useState(
    settings.bdt_exchange_rate || "122"
  );
  const [pixelId, setPixelId] = useState(settings.meta_pixel_id || "");
  const [adAccountId, setAdAccountId] = useState(settings.ad_account_id || "");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSaveSettings({
      gemini_api_key: geminiKey.trim(),
      bdt_exchange_rate: exchangeRate.trim() || "122",
      meta_pixel_id: pixelId.trim(),
      ad_account_id: adAccountId.trim(),
    });
    setSaving(false);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[var(--canvas-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--gold-soft)] text-[var(--gold-accent)]">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif-gallery text-xl font-bold text-[var(--ink-primary)]">
                {t.title}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--canvas-elevated)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.geminiKeyLabel}
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
            <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
              {t.geminiKeyHint}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.exchangeRateLabel}
              </label>
              <input
                type="number"
                min="80"
                max="250"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.pixelIdLabel}
              </label>
              <input
                type="text"
                value={pixelId}
                onChange={(e) => setPixelId(e.target.value)}
                placeholder="123456789012345"
                className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.adAccountLabel}
            </label>
            <input
              type="text"
              value={adAccountId}
              onChange={(e) => setAdAccountId(e.target.value)}
              placeholder="act_1234567890"
              className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--canvas-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--canvas-border)] px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--canvas-elevated)]"
            >
              {t.closeBtn}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A67C37] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8E682B] disabled:opacity-60"
            >
              {savedToast ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Saved</span>
                </>
              ) : (
                <span>{saving ? "..." : t.saveBtn}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

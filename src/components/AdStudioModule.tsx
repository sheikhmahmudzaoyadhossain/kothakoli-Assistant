"use client";

import { useState } from "react";
import {
  BookmarkPlus,
  Check,
  Copy,
  Film,
  Palette,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";
import type { SavedAdCopy } from "@/lib/supabase";
import type { GeneratedAdOutput } from "@/lib/templates";

interface AdStudioModuleProps {
  lang: Lang;
  geminiApiKey?: string;
  savedCopies: SavedAdCopy[];
  onSaveCopy: (
    copy: Omit<SavedAdCopy, "id" | "created_at">
  ) => Promise<void>;
  onDeleteCopy: (id: string) => Promise<void>;
}

const QUICK_ARTWORKS = [
  "Islamic Calligraphy — Surah Ar-Rahman",
  "3-Piece Living Room Canvas",
  "Abstract Painting Show — Limited Edition",
  "Custom Size Wall Canvas Print",
];

export function AdStudioModule({
  lang,
  geminiApiKey,
  savedCopies,
  onSaveCopy,
  onDeleteCopy,
}: AdStudioModuleProps) {
  const t = translations[lang].studio;

  const [artworkName, setArtworkName] = useState(QUICK_ARTWORKS[0]);
  const [dimensionsMaterial, setDimensionsMaterial] = useState(
    "24x36 inch, 380 GSM Cotton Canvas, Floating Gold Frame"
  );
  const [priceOffer, setPriceOffer] = useState(
    "৳4,500 (Free Dhaka Delivery)"
  );
  const [objective, setObjective] = useState<
    "landing_page" | "messenger_whatsapp"
  >("landing_page");

  const [generating, setGenerating] = useState(false);
  const [output, setOutput] = useState<GeneratedAdOutput | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterObj, setFilterObj] = useState<string>("all");

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artworkName,
          dimensionsMaterial,
          priceOffer,
          objective,
          geminiApiKey,
        }),
      });
      const data = await res.json();
      setOutput(data);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!output) return;
    setSaving(true);
    await onSaveCopy({
      artwork_name: artworkName,
      dimensions_material: dimensionsMaterial,
      price_offer: priceOffer,
      objective,
      language: "both",
      primary_text_en: output.primary_text_en,
      primary_text_bn: output.primary_text_bn,
      headline_en: output.headline_en,
      headline_bn: output.headline_bn,
      cta_recommendation: output.cta_recommendation,
      reels_direction: output.reels_direction,
    });
    setSaving(false);
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1400);
  }

  const filteredSaved = savedCopies.filter((c) =>
    filterObj === "all" ? true : c.objective === filterObj
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold-accent)]">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif-gallery text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
              {t.heading}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {t.subheading}
            </p>
          </div>
        </div>

        {/* Quick presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_ARTWORKS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setArtworkName(item)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                artworkName === item
                  ? "border-[var(--gold-accent)] bg-[var(--gold-soft)] text-[var(--gold-accent)]"
                  : "border-[var(--canvas-border)] bg-[var(--canvas-bg)] text-[var(--ink-secondary)] hover:border-[var(--gold-accent)]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <form onSubmit={handleGenerate} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.artworkLabel}
            </label>
            <input
              type="text"
              required
              value={artworkName}
              onChange={(e) => setArtworkName(e.target.value)}
              placeholder={t.artworkPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.dimensionsLabel}
            </label>
            <input
              type="text"
              value={dimensionsMaterial}
              onChange={(e) => setDimensionsMaterial(e.target.value)}
              placeholder={t.dimensionsPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.priceLabel}
            </label>
            <input
              type="text"
              value={priceOffer}
              onChange={(e) => setPriceOffer(e.target.value)}
              placeholder={t.pricePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.objectiveLabel}
            </label>
            <select
              value={objective}
              onChange={(e) =>
                setObjective(
                  e.target.value as "landing_page" | "messenger_whatsapp"
                )
              }
              className="mt-1.5 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            >
              <option value="landing_page">{t.objLanding}</option>
              <option value="messenger_whatsapp">{t.objMessenger}</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A67C37] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8E682B] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              <span>{generating ? t.generating : t.generateBtn}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Generated Output */}
      {output && (
        <div className="rounded-2xl border border-[#A67C37]/40 bg-[var(--canvas-surface)] p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--canvas-border)] pb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--gold-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              {output.source === "gemini" ? t.sourceGemini : t.sourceTemplate}
            </span>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E1B18] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition hover:bg-[#332E27] dark:bg-[#D4AF37] dark:text-[#121110]"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>{t.saveCopyBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* English Primary */}
            <div className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.primaryEn}
                </span>
                <button
                  type="button"
                  onClick={() => copyText("p-en", output.primary_text_en)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--gold-accent)]"
                >
                  {copiedField === "p-en" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedField === "p-en" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--ink-primary)]">
                {output.primary_text_en}
              </p>
              <div className="mt-3 border-t border-[var(--canvas-border)] pt-2">
                <span className="text-[11px] font-semibold uppercase text-[var(--ink-secondary)]">
                  {t.headlineEn}:
                </span>
                <p className="text-sm font-bold text-[var(--ink-primary)]">
                  {output.headline_en}
                </p>
              </div>
            </div>

            {/* Bangla Primary */}
            <div className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.primaryBn}
                </span>
                <button
                  type="button"
                  onClick={() => copyText("p-bn", output.primary_text_bn)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--gold-accent)]"
                >
                  {copiedField === "p-bn" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedField === "p-bn" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--ink-primary)]">
                {output.primary_text_bn}
              </p>
              <div className="mt-3 border-t border-[var(--canvas-border)] pt-2">
                <span className="text-[11px] font-semibold uppercase text-[var(--ink-secondary)]">
                  {t.headlineBn}:
                </span>
                <p className="text-sm font-bold text-[var(--ink-primary)]">
                  {output.headline_bn}
                </p>
              </div>
            </div>
          </div>

          {/* CTA & Reels Shot Direction */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-elevated)] p-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.ctaLabel}
              </span>
              <p className="mt-1.5 text-sm font-semibold text-[var(--gold-accent)]">
                {output.cta_recommendation}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-elevated)] p-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  <Film className="h-3.5 w-3.5 text-[var(--gold-accent)]" />
                  {t.reelsLabel}
                </span>
                <button
                  type="button"
                  onClick={() => copyText("reels", output.reels_direction)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--gold-accent)]"
                >
                  {copiedField === "reels" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[var(--ink-primary)]">
                {output.reels_direction}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Saved Ad Copies Library */}
      <div className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif-gallery text-xl font-bold text-[var(--ink-primary)]">
            {t.savedLibrary} ({filteredSaved.length})
          </h3>
          <select
            value={filterObj}
            onChange={(e) => setFilterObj(e.target.value)}
            className="rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]"
          >
            <option value="all">{t.filterAll}</option>
            <option value="landing_page">{t.objLanding}</option>
            <option value="messenger_whatsapp">{t.objMessenger}</option>
          </select>
        </div>

        {filteredSaved.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--canvas-border)] p-6 text-center text-sm text-[var(--ink-secondary)]">
            {t.noSaved}
          </p>
        ) : (
          <div className="space-y-3">
            {filteredSaved.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-serif-gallery text-lg font-bold text-[var(--ink-primary)]">
                      {item.artwork_name}
                    </h4>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {item.dimensions_material} • {item.price_offer}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold-accent)]">
                      {item.objective === "landing_page"
                        ? t.objLanding
                        : t.objMessenger}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `saved-${item.id}`,
                          `${item.headline_en}\n\n${item.primary_text_en}\n\n---\n\n${item.headline_bn}\n\n${item.primary_text_bn}`
                        )
                      }
                      className="rounded-lg border border-[var(--canvas-border)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--gold-accent)]"
                      title="Copy EN + BN"
                    >
                      {copiedField === `saved-${item.id}` ? (
                        <Check className="h-3.5 w-3.5 text-[var(--gold-accent)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCopy(item.id)}
                      className="rounded-lg border border-[var(--canvas-border)] p-1.5 text-[var(--ink-secondary)] hover:text-red-500"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                  {item.primary_text_bn}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

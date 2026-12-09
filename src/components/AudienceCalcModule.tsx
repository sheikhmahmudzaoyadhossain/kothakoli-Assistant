"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  MapPin,
  Users,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";
import { TARGETING_PRESETS } from "@/lib/templates";

interface AudienceCalcModuleProps {
  lang: Lang;
  defaultExchangeRate?: number;
}

export function AudienceCalcModule({
  lang,
  defaultExchangeRate = 122,
}: AudienceCalcModuleProps) {
  const t = translations[lang].audience;
  const [dailyUsd, setDailyUsd] = useState(7);
  const [exchangeRate, setExchangeRate] = useState(defaultExchangeRate);
  const [scalePct, setScalePct] = useState(25);
  const [days, setDays] = useState(30);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dailyBdt = Math.round(dailyUsd * exchangeRate);
  const scaledDailyUsd = Number((dailyUsd * (1 + scalePct / 100)).toFixed(2));
  const scaledDailyBdt = Math.round(scaledDailyUsd * exchangeRate);
  const horizonUsd = Number((dailyUsd * days).toFixed(2));
  const horizonBdt = Math.round(horizonUsd * exchangeRate);

  function copyPreset(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1400);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold-accent)]">
            <Users className="h-5 w-5" />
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
      </div>

      {/* Targeting Presets */}
      <div>
        <h3 className="mb-3 font-serif-gallery text-xl font-bold text-[var(--ink-primary)]">
          {t.presetsTitle}
        </h3>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {TARGETING_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold-accent)]">
                    {preset.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyPreset(preset.id, preset.summary_text)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)]"
                  >
                    {copiedId === preset.id ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {copiedId === preset.id ? "Copied" : t.copyTargeting}
                    </span>
                  </button>
                </div>

                <h4 className="mt-3 font-serif-gallery text-lg font-bold text-[var(--ink-primary)]">
                  {lang === "bn" ? preset.name_bn : preset.name_en}
                </h4>

                <div className="mt-3 space-y-2 text-xs text-[var(--ink-secondary)]">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-accent)]" />
                    <span>{preset.locations}</span>
                  </div>
                  <p>
                    <strong className="text-[var(--ink-primary)]">Age:</strong>{" "}
                    {preset.age} ({preset.gender})
                  </p>
                  <p>
                    <strong className="text-[var(--ink-primary)]">
                      Placements:
                    </strong>{" "}
                    {preset.placements}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {preset.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-md border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-2 py-0.5 text-[11px] text-[var(--ink-primary)]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Scaling Calculator */}
      <div className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2.5">
          <Calculator className="h-5 w-5 text-[var(--gold-accent)]" />
          <h3 className="font-serif-gallery text-xl font-bold text-[var(--ink-primary)]">
            {t.calcTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[var(--ink-secondary)]">
                  {t.dailyBudgetLabel}
                </span>
                <span className="text-[var(--gold-accent)]">${dailyUsd}/day</span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={1}
                value={dailyUsd}
                onChange={(e) => setDailyUsd(Number(e.target.value))}
                className="mt-2 w-full accent-[#A67C37]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[var(--ink-secondary)]">
                <span>$5 (Testing Min)</span>
                <span>$10 (Recommended)</span>
                <span>$50</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.exchangeRateLabel}
                </label>
                <input
                  type="number"
                  min={80}
                  max={250}
                  value={exchangeRate}
                  onChange={(e) =>
                    setExchangeRate(Math.max(1, Number(e.target.value)))
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.scalePercentLabel}
                </label>
                <input
                  type="number"
                  min={10}
                  max={30}
                  value={scalePct}
                  onChange={(e) =>
                    setScalePct(
                      Math.min(30, Math.max(5, Number(e.target.value)))
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.daysLabel}
                </label>
                <input
                  type="number"
                  min={3}
                  max={90}
                  value={days}
                  onChange={(e) =>
                    setDays(Math.max(1, Number(e.target.value)))
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
                />
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.estDailyBdt}
              </span>
              <p className="mt-2 font-serif-gallery text-2xl font-bold text-[var(--ink-primary)]">
                ৳{dailyBdt.toLocaleString()}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                ${dailyUsd.toFixed(2)} USD / day
              </p>
            </div>

            <div className="rounded-xl border border-[#A67C37]/40 bg-[var(--gold-soft)] p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
                {t.post72Budget}
              </span>
              <p className="mt-2 font-serif-gallery text-2xl font-bold text-[var(--ink-primary)]">
                ${scaledDailyUsd}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                ৳{scaledDailyBdt.toLocaleString()} BDT (+{scalePct}%)
              </p>
            </div>

            <div className="rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.monthlyEst} ({days}d)
              </span>
              <p className="mt-2 font-serif-gallery text-2xl font-bold text-[var(--ink-primary)]">
                ৳{horizonBdt.toLocaleString()}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                ${horizonUsd} USD total
              </p>
            </div>
          </div>
        </div>

        {/* 72-Hour Warning Banner */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {t.learningRuleTitle}
            </h4>
            <p className="mt-0.5 text-xs text-amber-900/80 dark:text-amber-200/80">
              {t.learningRuleDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

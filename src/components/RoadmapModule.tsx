"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  FileText,
  Save,
  Sparkles,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";
import type { SetupStep } from "@/lib/supabase";

interface RoadmapModuleProps {
  lang: Lang;
  steps: SetupStep[];
  onToggleStepComplete: (step: SetupStep) => Promise<void>;
  onToggleChecklistItem: (step: SetupStep, itemId: string) => Promise<void>;
  onSaveNotes: (step: SetupStep, notes: string) => Promise<void>;
}

export function RoadmapModule({
  lang,
  steps,
  onToggleStepComplete,
  onToggleChecklistItem,
  onSaveNotes,
}: RoadmapModuleProps) {
  const t = translations[lang].roadmap;
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  const completedCount = steps.filter((s) => s.is_completed).length;
  const progressPct =
    steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  async function handleNoteSave(step: SetupStep) {
    const noteText =
      notesDraft[step.id] !== undefined ? notesDraft[step.id] : step.user_notes;
    await onSaveNotes(step, noteText);
    setSavedId(step.id);
    setTimeout(() => setSavedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      {/* Header + Progress */}
      <div className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif-gallery text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
              {t.heading}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {t.subheading}
            </p>
          </div>
          <div className="min-w-[220px] rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-elevated)] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.progressLabel}
              </span>
              <span className="text-[var(--gold-accent)]">{progressPct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--canvas-border)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#A67C37] to-[#D4AF37] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--ink-secondary)]">
              {completedCount} / {steps.length} {t.stepsCompleted}
            </p>
          </div>
        </div>
      </div>

      {/* 5 Phases */}
      <div className="space-y-4">
        {steps.map((step) => {
          const title = lang === "bn" ? step.title_bn : step.title_en;
          const desc = lang === "bn" ? step.description_bn : step.description_en;
          const noteValue =
            notesDraft[step.id] !== undefined
              ? notesDraft[step.id]
              : step.user_notes;

          return (
            <div
              key={step.id}
              className={`rounded-2xl border transition-all ${
                step.is_completed
                  ? "border-[#A67C37]/50 bg-[var(--canvas-surface)] shadow-sm"
                  : "border-[var(--canvas-border)] bg-[var(--canvas-surface)]"
              }`}
            >
              <div className="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                        step.is_completed
                          ? "border-[#A67C37] bg-[#A67C37] text-white"
                          : "border-[var(--canvas-border)] bg-[var(--canvas-elevated)] text-[var(--gold-accent)]"
                      }`}
                    >
                      {step.step_number}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif-gallery text-xl font-bold text-[var(--ink-primary)]">
                          {title}
                        </h3>
                        {step.is_completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold-accent)]">
                            <Sparkles className="h-3 w-3" />
                            {t.completedBadge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {desc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleStepComplete(step)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      step.is_completed
                        ? "border-[#A67C37] bg-[var(--gold-soft)] text-[var(--gold-accent)]"
                        : "border-[var(--canvas-border)] bg-[var(--canvas-bg)] text-[var(--ink-primary)] hover:border-[var(--gold-accent)]"
                    }`}
                  >
                    {step.is_completed ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--gold-accent)]" />
                    ) : (
                      <Circle className="h-4 w-4 opacity-50" />
                    )}
                    <span>
                      {step.is_completed ? t.completedBadge : t.markComplete}
                    </span>
                  </button>
                </div>

                {/* Sub-checklist */}
                <div className="mt-5 space-y-2.5 pl-0 sm:pl-12">
                  {(step.checklist_items || []).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleChecklistItem(step, item.id)}
                      className="flex w-full items-start gap-3 rounded-xl border border-[var(--canvas-border)]/70 bg-[var(--canvas-bg)] px-3.5 py-2.5 text-left transition hover:border-[var(--gold-accent)]/60"
                    >
                      {item.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-accent)]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)] opacity-50" />
                      )}
                      <span
                        className={`text-sm ${
                          item.done
                            ? "text-[var(--ink-secondary)] line-through opacity-75"
                            : "text-[var(--ink-primary)]"
                        }`}
                      >
                        {lang === "bn" ? item.text_bn : item.text_en}
                      </span>
                    </button>
                  ))}

                  {/* Notes */}
                  <div className="pt-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                      <FileText className="h-3.5 w-3.5 text-[var(--gold-accent)]" />
                      {t.notesLabel}
                    </label>
                    <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                      <textarea
                        rows={2}
                        value={noteValue}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({
                            ...prev,
                            [step.id]: e.target.value,
                          }))
                        }
                        placeholder={t.notesPlaceholder}
                        className="w-full rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-3.5 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleNoteSave(step)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-xl bg-[#1E1B18] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition hover:bg-[#332E27] dark:bg-[#D4AF37] dark:text-[#121110]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>{savedId === step.id ? t.saved : t.saveNotes}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

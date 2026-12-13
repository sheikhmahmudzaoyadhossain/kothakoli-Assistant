"use client";

import React from "react";
import { Play, Zap, Shield } from "lucide-react";
import type { Language, ModuleMode } from "@/lib/types";
import { getText } from "@/lib/i18n";

const BADGE_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  AUTO: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  HEALTHY: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  FIXED: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  PUBLISHED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  COMPLETED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  MANUAL: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
  DRAFT: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30",
  PAUSED: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  WARNING: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  QUEUED: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  RUNNING: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  SCHEDULED: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  ERROR: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  FAILED: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toUpperCase();
  const cls =
    BADGE_STYLES[key] ||
    "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border-zinc-500/30";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-wide border ${cls}`}
    >
      {key}
    </span>
  );
}

export function ModuleHeaderBar({
  title,
  description,
  mode,
  onToggleMode,
  onRunNow,
  running,
  lang,
}: {
  title: string;
  description: string;
  mode: ModuleMode;
  onToggleMode: () => void;
  onRunNow: () => void;
  running?: boolean;
  lang: Language;
}) {
  const t = getText(lang);
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {title}
          </h1>
          <StatusBadge status={mode} />
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>
      </div>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMode}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
            mode === "auto"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
              : "bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
          }`}
        >
          {mode === "auto" ? <Zap className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
          {mode === "auto" ? t.controls.auto : t.controls.manual}
        </button>
        <button
          type="button"
          onClick={onRunNow}
          disabled={running}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          {running ? "Running..." : t.controls.runNow}
        </button>
      </div>
    </div>
  );
}

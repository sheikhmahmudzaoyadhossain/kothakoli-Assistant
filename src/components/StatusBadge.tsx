"use client";

import React from "react";

const BADGE_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  PUBLISHED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  INFO: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  SUCCESS: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  DRAFT: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30",
  WARNING: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  ERROR: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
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

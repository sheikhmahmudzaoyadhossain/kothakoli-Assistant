"use client";

import React, { useState } from "react";
import { RotateCcw, Terminal } from "lucide-react";
import type { ActivityLog, AutomationTask, Language } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { StatusBadge } from "./StatusBadge";

export function TaskQueuePanel({
  lang,
  tasks,
  logs,
  onRefresh,
}: {
  lang: Language;
  tasks: AutomationTask[];
  logs: ActivityLog[];
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [levelFilter, setLevelFilter] = useState("all");
  const [busy, setBusy] = useState(false);

  async function retryTask(taskId: string) {
    setBusy(true);
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "retry", taskId }),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  const filteredLogs =
    levelFilter === "all" ? logs : logs.filter((l) => l.level === levelFilter);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {t.nav.taskQueue}
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t.modules.queueDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Automation Task Queue */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
          <h2 className="text-sm font-semibold">Worker Queue ({tasks.length})</h2>
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">{task.task_type}</span>
                    <StatusBadge status={task.status} />
                  </div>
                  {task.status === "failed" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => retryTask(task.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Retry
                    </button>
                  )}
                </div>
                <div className="text-[11px] text-zinc-500">
                  Target: {task.target_system} • Mode: {task.execution_mode} •{" "}
                  {new Date(task.created_at).toLocaleString()}
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="text-xs text-zinc-500 py-8 text-center">
                Queue is empty. Trigger an action from any module to dispatch tasks.
              </div>
            )}
          </div>
        </div>

        {/* Live Activity Logs */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-500" />
              <h2 className="text-sm font-semibold">Live Execution Logs</h2>
            </div>
            <div className="flex items-center gap-1">
              {["all", "info", "success", "warning", "error"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-2 py-1 rounded text-[11px] capitalize cursor-pointer ${
                    levelFilter === lvl
                      ? "bg-emerald-600 text-white"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-xs flex items-start justify-between gap-2"
              >
                <div className="flex items-start gap-2">
                  <StatusBadge status={log.level} />
                  <div>
                    <span className="font-mono text-[11px] text-zinc-500 mr-1.5">
                      [{log.module}]
                    </span>
                    <span>{log.message}</span>
                  </div>
                </div>
                <span className="text-[11px] text-zinc-400 shrink-0">
                  {new Date(log.created_at).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Save, CheckCircle2, Sparkles } from "lucide-react";
import type { Language, SystemSetting } from "@/lib/types";
import { getText } from "@/lib/i18n";

const VAULT_FIELDS = [
  { key: "kothakoli_site_url", label: "Kothakoli Website URL", category: "website", secret: false },
  { key: "kothakoli_admin_url", label: "Kothakoli Admin URL", category: "website", secret: false },
  { key: "kothakoli_admin_email", label: "Website Admin Email", category: "website", secret: false },
  { key: "kothakoli_admin_password", label: "Website Admin Password", category: "website", secret: true },
  { key: "meta_page_name", label: "Facebook Page Name", category: "meta", secret: false },
  { key: "meta_page_id", label: "Meta Page ID", category: "meta", secret: false },
  { key: "meta_access_token", label: "Meta Graph Access Token", category: "meta", secret: true },
  { key: "meta_pixel_id", label: "Meta Pixel ID", category: "meta", secret: false },
  { key: "meta_ad_account_id", label: "Meta Ad Account ID", category: "meta", secret: false },
  { key: "gemini_api_key", label: "Gemini API Key", category: "ai", secret: true },
  { key: "cdp_endpoint", label: "Antigravity Browser CDP Port", category: "worker", secret: false },
];

export function SettingsVaultPanel({
  lang,
  settings,
  onRefresh,
}: {
  lang: Language;
  settings: SystemSetting[];
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const s of settings) {
      next[s.key] = s.value;
    }
    setValues(next);
  }, [settings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage("");
    try {
      const updates = VAULT_FIELDS.map((f) => ({
        key: f.key,
        value: values[f.key] ?? "",
        category: f.category,
        is_secret: f.secret,
      }));
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const json = (await res.json()) as { envSync?: { message: string } };
      await onRefresh();
      setStatusMessage(
        `Encrypted & Saved to Supabase. ${json.envSync?.message || ""}`.trim()
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAutoDiscover() {
    setDiscovering(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "discover_meta_assets" }),
      });
      if (res.ok) {
        setStatusMessage(
          "Queued Meta Asset Auto-Discovery! Make sure `npm run worker` is running alongside your logged-in CDP browser (port 9222)."
        );
        await onRefresh();
      }
    } finally {
      setDiscovering(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {t.nav.settings}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.modules.settingsDesc}
          </p>
        </div>
        <button
          type="button"
          disabled={discovering}
          onClick={handleAutoDiscover}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          {discovering ? "Queuing Discovery..." : "Auto-Fetch from Logged-In Browser"}
        </button>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VAULT_FIELDS.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {field.secret && <KeyRound className="w-3 h-3 text-amber-500" />}
                {field.label}
              </label>
              <input
                type={field.secret ? "password" : "text"}
                value={values[field.key] ?? ""}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                placeholder={field.secret ? "Enter secret (stored AES-GCM encrypted)" : ""}
                className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent font-mono"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <span className="text-[11px] text-zinc-500">
            Saving locally also updates <code className="font-mono">.env.local</code> automatically.
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? "Encrypting & Saving..." : "Save Vault Configuration"}
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { MessageSquare, Send, Sparkles, Video } from "lucide-react";
import type { Language, ModuleMode, SocialPost, SyncedProduct } from "@/lib/types";
import { getText } from "@/lib/i18n";
import { ModuleHeaderBar, StatusBadge } from "./StatusBadge";

export function MetaSuitePanel({
  lang,
  mode,
  onToggleMode,
  products,
  socialPosts,
  onRefresh,
}: {
  lang: Language;
  mode: ModuleMode;
  onToggleMode: () => void;
  products: SyncedProduct[];
  socialPosts: SocialPost[];
  onRefresh: () => void;
}) {
  const t = getText(lang);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [tone, setTone] = useState("persuasive");
  const [customerMsg, setCustomerMsg] = useState(
    "Bhai Ayatul Kursi frame er price koto ar Dhaka te delivery koto din lagbe?"
  );
  const [inboxReply, setInboxReply] = useState("");
  const [busy, setBusy] = useState(false);

  async function postMeta(payload: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { reply?: string };
      if (json.reply) setInboxReply(json.reply);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <ModuleHeaderBar
        title={t.nav.metaSuite}
        description={t.modules.metaDesc}
        mode={mode}
        onToggleMode={onToggleMode}
        onRunNow={() =>
          postMeta({
            action: "generate_post",
            productId: selectedProductId || products[0]?.id,
            tone,
          })
        }
        running={busy}
        lang={lang}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Post Generator & Scheduler */}
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">KothakoliArtbd Post & First-Comment Generator</h2>
            <StatusBadge status="ACTIVE" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            >
              <option value="persuasive">Persuasive Offer (BN + EN)</option>
              <option value="storytelling">Craftsmanship Story</option>
              <option value="urgent">Flash Sale / Limited Stock</option>
            </select>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              postMeta({
                action: "generate_post",
                productId: selectedProductId || products[0]?.id,
                tone,
              })
            }
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Generate Post + First Comment
          </button>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {socialPosts.map((post) => (
              <div
                key={post.id}
                className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <StatusBadge status={post.status} />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        postMeta({ action: "publish_post", postId: post.id, executionMode: "api" })
                      }
                      className="px-2.5 py-1 rounded bg-sky-600 text-white text-[11px] font-medium cursor-pointer"
                    >
                      Graph API
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        postMeta({
                          action: "publish_post",
                          postId: post.id,
                          executionMode: "browser",
                        })
                      }
                      className="px-2.5 py-1 rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] font-medium cursor-pointer"
                    >
                      Meta Studio CDP
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                  {post.caption}
                </p>
                {post.first_comment && (
                  <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[11px]">
                    <strong>First Comment:</strong> {post.first_comment}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Smart Inbox + Meta Studio Bridge */}
        <div className="space-y-5">
          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              <h2 className="text-sm font-semibold">Smart Inbox & Comment Responder (24h Safe)</h2>
            </div>
            <textarea
              value={customerMsg}
              onChange={(e) => setCustomerMsg(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 bg-transparent"
              placeholder="Paste customer comment or inbox message..."
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => postMeta({ action: "generate_reply", customerMessage: customerMsg })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Draft Catalog-Aware Reply
            </button>
            {inboxReply && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs whitespace-pre-wrap">
                {inboxReply}
              </div>
            )}
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-indigo-500" />
              <h2 className="text-sm font-semibold">Antigravity Meta Studio Bridge (CDP)</h2>
            </div>
            <p className="text-xs text-zinc-500">
              Dispatch authenticated workflows to your open Antigravity Chromium session (port 9222).
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  postMeta({ action: "meta_studio_task", studioTaskType: "schedule_reel" })
                }
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 cursor-pointer"
              >
                Schedule Reel Draft
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  postMeta({ action: "meta_studio_task", studioTaskType: "catalog_tagging" })
                }
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 cursor-pointer"
              >
                Sync Meta Catalog Tags
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  postMeta({ action: "meta_studio_task", studioTaskType: "meta_page_audit" })
                }
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 cursor-pointer"
              >
                Audit Page Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

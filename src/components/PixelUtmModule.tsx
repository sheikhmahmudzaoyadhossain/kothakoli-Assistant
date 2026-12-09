"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { translations } from "@/lib/i18n";
import type { LandingPage } from "@/lib/supabase";

interface PixelUtmModuleProps {
  lang: Lang;
  pages: LandingPage[];
  onAddPage: (
    page: Omit<LandingPage, "id" | "created_at">
  ) => Promise<void>;
  onTogglePixelEvent: (
    page: LandingPage,
    eventKey:
      | "pixel_pageview"
      | "pixel_viewcontent"
      | "pixel_addtocart"
      | "pixel_initiatecheckout"
      | "pixel_purchase"
  ) => Promise<void>;
  onDeletePage: (id: string) => Promise<void>;
}

const PIXEL_EVENTS: {
  key:
    | "pixel_pageview"
    | "pixel_viewcontent"
    | "pixel_addtocart"
    | "pixel_initiatecheckout"
    | "pixel_purchase";
  label: string;
}[] = [
  { key: "pixel_pageview", label: "PageView" },
  { key: "pixel_viewcontent", label: "ViewContent" },
  { key: "pixel_addtocart", label: "AddToCart" },
  { key: "pixel_initiatecheckout", label: "InitiateCheckout" },
  { key: "pixel_purchase", label: "Purchase" },
];

export function PixelUtmModule({
  lang,
  pages,
  onAddPage,
  onTogglePixelEvent,
  onDeletePage,
}: PixelUtmModuleProps) {
  const t = translations[lang].pixel;
  const [name, setName] = useState("");
  const [path, setPath] = useState("/custom-canvas");
  const [utmCampaign, setUtmCampaign] = useState("kothakoli_custom_canvas");
  const [utmContent, setUtmContent] = useState("carousel_v1");
  const [notes, setNotes] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function buildUtmUrl(rawPath: string, camp: string, content: string) {
    const cleanPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    const base = `https://kothakoli.com.bd${cleanPath}`;
    const params = new URLSearchParams({
      utm_source: "facebook",
      utm_medium: "paid_social",
      utm_campaign: camp.trim() || "kothakoli_campaign",
    });
    if (content.trim()) {
      params.set("utm_content", content.trim());
    }
    return { fullUrl: base, utmUrl: `${base}?${params.toString()}` };
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const { fullUrl, utmUrl } = buildUtmUrl(path, utmCampaign, utmContent);
    await onAddPage({
      name: name.trim(),
      path: path.startsWith("/") ? path.trim() : `/${path.trim()}`,
      full_url: fullUrl,
      pixel_pageview: true,
      pixel_viewcontent: false,
      pixel_addtocart: false,
      pixel_initiatecheckout: false,
      pixel_purchase: false,
      utm_campaign: utmCampaign.trim(),
      utm_content: utmContent.trim(),
      generated_utm_url: utmUrl,
      notes: notes.trim(),
    });
    setName("");
    setNotes("");
  }

  function copyUrl(id: string, url: string) {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1400);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold-accent)]">
            <Link2 className="h-5 w-5" />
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

        {/* Add Landing Page Form */}
        <form
          onSubmit={handleAdd}
          className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-4 md:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.pageName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Custom Canvas Order"
              className="mt-1 w-full rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.pagePath}
            </label>
            <input
              type="text"
              required
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder="/calligraphy"
              className="mt-1 w-full rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.utmCampaign}
            </label>
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="kothakoli_calligraphy_sales"
              className="mt-1 w-full rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.utmContent}
            </label>
            <input
              type="text"
              value={utmContent}
              onChange={(e) => setUtmContent(e.target.value)}
              placeholder="reels_gold_frame"
              className="mt-1 w-full rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notes}
              className="w-full rounded-lg border border-[var(--canvas-border)] bg-[var(--canvas-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--gold-accent)]"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A67C37] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8E682B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addBtn}</span>
          </button>
        </form>
      </div>

      {/* Landing Pages List */}
      <div className="space-y-4">
        {pages.map((page) => {
          const readyCount = PIXEL_EVENTS.filter((ev) => page[ev.key]).length;
          return (
            <div
              key={page.id}
              className="rounded-2xl border border-[var(--canvas-border)] bg-[var(--canvas-surface)] p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif-gallery text-xl font-bold text-[var(--ink-primary)]">
                      {page.name}
                    </h3>
                    <a
                      href={page.full_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--canvas-border)] bg-[var(--canvas-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--gold-accent)] hover:underline"
                    >
                      <span>{page.path}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {page.notes && (
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {page.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--gold-accent)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {readyCount}/5 Events
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePage(page.id)}
                    className="rounded-lg border border-[var(--canvas-border)] p-1.5 text-[var(--ink-secondary)] hover:text-red-500"
                    title={t.delete}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Pixel Event Toggles */}
              <div className="mt-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {t.pixelReadiness}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PIXEL_EVENTS.map((ev) => {
                    const active = page[ev.key];
                    return (
                      <button
                        key={ev.key}
                        type="button"
                        onClick={() => onTogglePixelEvent(page, ev.key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-[var(--canvas-border)] bg-[var(--canvas-bg)] text-[var(--ink-secondary)] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? "bg-emerald-500" : "bg-stone-400"
                          }`}
                        />
                        <span>{ev.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* UTM Link */}
              <div className="mt-4 rounded-xl border border-[var(--canvas-border)] bg-[var(--canvas-bg)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                    {t.generatedUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyUrl(page.id, page.generated_utm_url)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)]"
                  >
                    {copiedId === page.id ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedId === page.id ? "Copied" : t.copyUrl}</span>
                  </button>
                </div>
                <p className="mt-1 break-all font-mono text-[11px] text-[var(--ink-primary)]">
                  {page.generated_utm_url}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

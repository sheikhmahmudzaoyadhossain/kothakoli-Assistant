import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getServerSupabase() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const url =
    rawUrl && rawUrl.startsWith("http")
      ? rawUrl
      : "https://placeholder.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "placeholder-anon-key";
  try {
    return createClient(url, key);
  } catch {
    return null;
  }
}

export async function GET() {
  const sb = getServerSupabase();
  if (!sb) {
    return NextResponse.json({ settings: {}, dbReady: false });
  }
  const { data, error } = await sb
    .from("app_settings")
    .select("setting_key, setting_value");

  if (error) {
    return NextResponse.json({ settings: {}, dbReady: false, error: error.message });
  }

  const map: Record<string, string> = {};
  for (const row of data || []) {
    map[row.setting_key] = row.setting_value;
  }
  return NextResponse.json({ settings: map, dbReady: true });
}

export async function POST(req: Request) {
  const sb = getServerSupabase();
  if (!sb) {
    return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  }
  try {
    const body = await req.json();
    const entries = Object.entries(body.settings || {}) as [string, string][];
    const rows = entries.map(([setting_key, setting_value]) => ({
      setting_key,
      setting_value: String(setting_value ?? ""),
      updated_at: new Date().toISOString(),
    }));

    const { error } = await sb
      .from("app_settings")
      .upsert(rows, { onConflict: "setting_key" });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

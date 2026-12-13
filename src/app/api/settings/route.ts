import { NextRequest, NextResponse } from "next/server";
import { encryptSecret, maskSecret } from "@/lib/crypto";
import { syncVaultToLocalEnv } from "@/lib/env-sync";
import { getSupabaseAdminClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const SECRET_KEYS = new Set([
  "kothakoli_admin_password",
  "meta_access_token",
  "gemini_api_key",
]);

export async function GET() {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.from("system_settings").select("*").order("category");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  const masked = (data || []).map((row) => ({
    ...row,
    value: row.is_secret && row.value ? maskSecret(row.value) : row.value,
    has_value: Boolean(row.value),
  }));
  return NextResponse.json({ settings: masked });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action?: "discover_meta_assets";
    updates?: Array<{ key: string; value: string; category?: string; is_secret?: boolean }>;
  };

  if (body.action === "discover_meta_assets") {
    const { data: settings } = await supabase
      .from("system_settings")
      .select("key,value")
      .in("key", ["kothakoli_site_url", "meta_page_name", "cdp_endpoint"]);

    const map = new Map((settings || []).map((s) => [s.key, s.value]));

    const { data: task, error } = await supabase
      .from("automation_tasks")
      .insert({
        task_type: "discover_meta_assets",
        target_system: "meta_suite",
        execution_mode: "browser",
        payload: {
          site_url: map.get("kothakoli_site_url") || "https://kothakoli.com.bd",
          page_name: map.get("meta_page_name") || "KothakoliArtbd",
          cdp_endpoint: map.get("cdp_endpoint") || "http://localhost:9222",
        },
        status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "settings",
      message:
        "Queued Meta Asset Auto-Discovery (Page ID, Ad Account ID, Pixel ID, Token) via Antigravity CDP Browser.",
      metadata: { task_id: task.id },
    });

    return NextResponse.json({ ok: true, task });
  }

  if (!body.updates || !Array.isArray(body.updates)) {
    return NextResponse.json({ error: "Invalid updates payload" }, { status: 400 });
  }

  const encryptionSecret =
    process.env.ENCRYPTION_SECRET || "kothakoli-assistant-vault-2026-secure-key";
  const plainUpdatesForEnv: Array<{ key: string; value: string }> = [];

  for (const item of body.updates) {
    const isSecret = item.is_secret ?? SECRET_KEYS.has(item.key);
    // Skip masked placeholder re-submissions
    if (isSecret && item.value.includes("••••")) {
      continue;
    }

    plainUpdatesForEnv.push({ key: item.key, value: item.value });
    const storedValue =
      isSecret && item.value ? await encryptSecret(item.value, encryptionSecret) : item.value;

    const { error } = await supabase.from("system_settings").upsert(
      {
        key: item.key,
        value: storedValue,
        category: item.category || "general",
        is_secret: isSecret,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  const envSync = await syncVaultToLocalEnv(plainUpdatesForEnv);

  await supabase.from("activity_logs").insert({
    level: "info",
    module: "settings",
    message: `Updated ${body.updates.length} system setting(s). ${envSync.message}`,
    metadata: { keys: body.updates.map((u) => u.key), envSynced: envSync.synced },
  });

  return NextResponse.json({ ok: true, envSync });
}

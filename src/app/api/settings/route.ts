import { NextRequest, NextResponse } from "next/server";
import { encryptSecret, maskSecret } from "@/lib/crypto";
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
    updates?: Array<{ key: string; value: string; category?: string; is_secret?: boolean }>;
  };

  if (!body.updates || !Array.isArray(body.updates)) {
    return NextResponse.json({ error: "Invalid updates payload" }, { status: 400 });
  }

  const encryptionSecret =
    process.env.ENCRYPTION_SECRET || "kothakoli-assistant-vault-2026-secure-key";

  for (const item of body.updates) {
    const isSecret = item.is_secret ?? SECRET_KEYS.has(item.key);
    // Skip masked placeholder re-submissions
    if (isSecret && item.value.includes("••••")) {
      continue;
    }
    const storedValue = isSecret && item.value ? await encryptSecret(item.value, encryptionSecret) : item.value;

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

  await supabase.from("activity_logs").insert({
    level: "info",
    module: "settings",
    message: `Updated ${body.updates.length} system setting(s).`,
    metadata: { keys: body.updates.map((u) => u.key) },
  });

  return NextResponse.json({ ok: true });
}

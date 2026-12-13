import { NextResponse } from "next/server";
import { maskSecret } from "@/lib/crypto";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      setupRequired: true,
      error: "Supabase environment variables are not configured.",
      settings: [],
      products: [],
      landingPages: [],
      socialPosts: [],
      tasks: [],
      logs: [],
    });
  }

  const supabase = getSupabaseAdminClient();

  try {
    const [settingsRes, productsRes, pagesRes, postsRes, tasksRes, logsRes] =
      await Promise.all([
        supabase.from("system_settings").select("*").order("category"),
        supabase.from("synced_products").select("*").order("last_synced_at", { ascending: false }),
        supabase.from("landing_pages").select("*").order("created_at", { ascending: false }),
        supabase.from("social_posts").select("*").order("id", { ascending: false }),
        supabase
          .from("automation_tasks")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(80),
      ]);

    const missingTableError = [
      settingsRes.error,
      productsRes.error,
      pagesRes.error,
      postsRes.error,
      tasksRes.error,
      logsRes.error,
    ].find((e) => e && (e.code === "42P01" || e.message?.includes("Could not find the table")));

    if (missingTableError) {
      return NextResponse.json({
        setupRequired: true,
        error: missingTableError.message,
        settings: [],
        products: [],
        landingPages: [],
        socialPosts: [],
        tasks: [],
        logs: [],
      });
    }

    const maskedSettings = (settingsRes.data || []).map((s) => ({
      ...s,
      value: s.is_secret && s.value ? maskSecret(s.value) : s.value,
      has_value: Boolean(s.value),
    }));

    return NextResponse.json({
      setupRequired: false,
      settings: maskedSettings,
      products: productsRes.data || [],
      landingPages: pagesRes.data || [],
      socialPosts: postsRes.data || [],
      tasks: tasksRes.data || [],
      logs: logsRes.data || [],
    });
  } catch (err) {
    return NextResponse.json(
      {
        setupRequired: true,
        error: err instanceof Error ? err.message : "Failed to load dashboard state",
        settings: [],
        products: [],
        landingPages: [],
        socialPosts: [],
        tasks: [],
        logs: [],
      },
      { status: 500 }
    );
  }
}

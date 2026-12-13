import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseAdminClient();
  const [tasksRes, logsRes] = await Promise.all([
    supabase.from("automation_tasks").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(80),
  ]);

  if (tasksRes.error || logsRes.error) {
    return NextResponse.json(
      { error: tasksRes.error?.message || logsRes.error?.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    tasks: tasksRes.data || [],
    logs: logsRes.data || [],
  });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdminClient();
  const body = (await req.json()) as {
    action: "retry";
    taskId: string;
  };

  if (body.action === "retry" && body.taskId) {
    const { error } = await supabase
      .from("automation_tasks")
      .update({ status: "pending", completed_at: null, result: {} })
      .eq("id", body.taskId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("activity_logs").insert({
      level: "info",
      module: "task_queue",
      message: `Re-queued task ${body.taskId} for execution.`,
      metadata: { task_id: body.taskId },
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

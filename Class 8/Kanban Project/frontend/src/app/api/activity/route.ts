import { createServerSupabaseClient } from "@/lib/supabase/config";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get("board_id");
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);

    if (!boardId) return NextResponse.json({ message: "Missing board_id" }, { status: 400 });

    const { data, error } = await supabase
      .from("activity_logs")
      .select("*, user:user_id(display_name, id)")
      .eq("board_id", boardId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) return NextResponse.json({ message: error.message }, { status: 400 });
    return NextResponse.json(data ?? []);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

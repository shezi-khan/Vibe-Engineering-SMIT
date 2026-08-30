import { createServerSupabaseClient } from "@/lib/supabase/config";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get("board_id");
    const query = searchParams.get("q");
    const priority = searchParams.get("priority");
    const assigneeId = searchParams.get("assignee_id");

    if (!boardId) return NextResponse.json({ message: "Missing board_id" }, { status: 400 });

    let queryBuilder = supabase
      .from("cards")
      .select("*")
      .eq("board_id", boardId);

    if (query) {
      queryBuilder = queryBuilder.or(`title.ilike.%${query}%,details.ilike.%${query}%`);
    }

    if (priority) {
      queryBuilder = queryBuilder.eq("priority", priority);
    }

    if (assigneeId) {
      queryBuilder = queryBuilder.eq("assignee_id", assigneeId);
    }

    const { data, error } = await queryBuilder.order("position");

    if (error) return NextResponse.json({ message: error.message }, { status: 400 });
    return NextResponse.json(data ?? []);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

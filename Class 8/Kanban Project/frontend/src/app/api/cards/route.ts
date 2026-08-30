import { createServerSupabaseClient } from "@/lib/supabase/config";
import { addCardSchema } from "@/lib/validation";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { boardId, columnId, title, details } = addCardSchema.parse(body);

    // Get next position
    const { data: existingCards, error: countError } = await supabase
      .from("cards")
      .select("position")
      .eq("column_id", columnId)
      .order("position", { ascending: false })
      .limit(1);

    if (countError) return NextResponse.json({ message: countError.message }, { status: 400 });

    const position = (existingCards?.[0]?.position ?? -1) + 1;

    const { data, error } = await supabase
      .from("cards")
      .insert({ board_id: boardId, column_id: columnId, title, details, position })
      .select()
      .single();

    if (error) return NextResponse.json({ message: error.message }, { status: 400 });

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
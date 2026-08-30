import { createServerSupabaseClient } from "@/lib/supabase/config";
import { addCommentSchema } from "@/lib/validation";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { card_id, content } = addCommentSchema.parse(body);

    const { data, error } = await supabase
      .from("comments")
      .insert({ card_id, user_id: user.id, content })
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

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const cardId = searchParams.get("card_id");

    if (!cardId) return NextResponse.json({ message: "Missing card_id" }, { status: 400 });

    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("card_id", cardId)
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ message: error.message }, { status: 400 });
    return NextResponse.json(data ?? []);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

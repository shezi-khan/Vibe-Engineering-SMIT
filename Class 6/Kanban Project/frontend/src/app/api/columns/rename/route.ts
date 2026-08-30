import { createServerSupabaseClient } from "@/lib/supabase/config";
import { renameColumnSchema } from "@/lib/validation";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id, title } = renameColumnSchema.parse(body);

    const { error } = await supabase
      .from("columns")
      .update({ title })
      .eq("id", id);

    if (error) return NextResponse.json({ message: error.message }, { status: 400 });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
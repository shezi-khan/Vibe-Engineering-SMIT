import { createServerSupabaseClient } from "@/lib/supabase/config";
import { deleteCardSchema } from "@/lib/validation";
import { NextResponse } from "next/server";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    deleteCardSchema.parse({ id });

    const { error } = await supabase.from("cards").delete().eq("id", id);
    if (error) return NextResponse.json({ message: error.message }, { status: 400 });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
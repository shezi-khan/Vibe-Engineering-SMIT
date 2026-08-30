import { createServerSupabaseClient } from "@/lib/supabase/config";
import { z } from "zod";
import { NextResponse } from "next/server";

const reorderSchema = z.object({
  cards: z.array(z.object({
    id: z.string().uuid(),
    column_id: z.string().uuid(),
    position: z.number().int().min(0),
  })),
});

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { cards } = reorderSchema.parse(body);

    const { error } = await supabase.rpc("update_card_positions", {
      cards: cards.map((c) => ({ id: c.id, column_id: c.column_id, position: c.position })),
    });

    if (error) return NextResponse.json({ message: error.message }, { status: 400 });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
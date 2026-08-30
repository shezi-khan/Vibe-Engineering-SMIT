"use server";

import { z } from "zod";
import { createServerSupabaseClient, type SupabaseServerClient } from "@/lib/supabase/config";
import {
  addCardSchema,
  renameColumnSchema,
  deleteCardSchema,
  updateCardPositionSchema,
  type AddCardInput,
  type RenameColumnInput,
  type DeleteCardInput,
  type UpdateCardPositionInput,
} from "@/lib/validation";

function validateAndAuth<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors.map((e) => e.message).join(", "));
  }
  return result.data;
}

export async function addCardAction(input: AddCardInput) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(addCardSchema, input);
  const position = await getNextPosition(supabase, validated.columnId);

  const { data, error } = await supabase
    .from("cards")
    .insert({
      board_id: validated.boardId,
      column_id: validated.columnId,
      title: validated.title,
      details: validated.details,
      position
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function renameColumnAction(input: RenameColumnInput) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(renameColumnSchema, input);

  const { error } = await supabase
    .from("columns")
    .update({ title: validated.title })
    .eq("id", validated.id);

  if (error) throw new Error(error.message);
  return { success: true };
}

export async function deleteCardAction(input: DeleteCardInput) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(deleteCardSchema, input);

  const { error } = await supabase.from("cards").delete().eq("id", validated.id);
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function updateCardPositionsAction(updates: UpdateCardPositionInput[]) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = updates.map((u) => validateAndAuth(updateCardPositionSchema, u));

  const { error } = await supabase.rpc("update_card_positions", {
    cards: validated.map((c) => ({ id: c.id, column_id: c.columnId, position: c.position })),
  });

  if (error) throw new Error(error.message);
  return { success: true };
}

async function getNextPosition(supabase: SupabaseServerClient, columnId: string): Promise<number> {
  const { data, error } = await supabase
    .from("cards")
    .select("position")
    .eq("column_id", columnId)
    .order("position", { ascending: false })
    .limit(1);

  if (error) throw new Error(error.message);
  return (data?.[0]?.position ?? -1) + 1;
}
"use server";

import { z } from "zod";
import { createServerSupabaseClient, type SupabaseServerClient } from "@/lib/supabase/config";
import {
  addCommentSchema,
  deleteCommentSchema,
  searchCardsSchema,
  type AddCommentInput,
  type DeleteCommentInput,
  type SearchCardsInput,
} from "@/lib/validation";
import type { Comment, Card } from "@/lib/types";

function validateAndAuth<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors.map((e) => e.message).join(", "));
  }
  return result.data;
}

export async function addComment(input: AddCommentInput): Promise<Comment> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(addCommentSchema, input);

  const { data, error } = await supabase
    .from("comments")
    .insert({
      card_id: validated.card_id,
      user_id: user.id,
      content: validated.content,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Log activity
  const card = await getCardWithBoard(supabase, validated.card_id);
  if (card) {
    await logActivity(supabase, card.board_id, user.id, "comment", "comment", data.id, {
      content: validated.content,
    });
  }

  return data;
}

export async function deleteComment(input: DeleteCommentInput): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(deleteCommentSchema, input);

  // Check authorization (must be owner)
  const { data: comment, error: commentError } = await supabase
    .from("comments")
    .select("user_id, card_id")
    .eq("id", validated.id)
    .single();

  if (commentError) throw new Error(commentError.message);
  if (!comment || comment.user_id !== user.id) throw new Error("Unauthorized");

  const { error } = await supabase.from("comments").delete().eq("id", validated.id);
  if (error) throw new Error(error.message);
}

export async function getCardComments(card_id: string): Promise<Comment[]> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("card_id", card_id)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function searchCards(input: SearchCardsInput): Promise<Card[]> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(searchCardsSchema, input);

  let query = supabase
    .from("cards")
    .select("*")
    .eq("board_id", validated.board_id);

  if (validated.query) {
    query = query.or(`title.ilike.%${validated.query}%,details.ilike.%${validated.query}%`);
  }

  if (validated.priority) {
    query = query.eq("priority", validated.priority);
  }

  if (validated.assignee_id) {
    query = query.eq("assignee_id", validated.assignee_id);
  }

  if (validated.due_date_from) {
    query = query.gte("due_date", validated.due_date_from);
  }

  if (validated.due_date_to) {
    query = query.lte("due_date", validated.due_date_to);
  }

  const { data, error } = await query.order("position");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getBoardActivity(board_id: string, limit = 50): Promise<any[]> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("activity_logs")
    .select("*, user:user_id(display_name, id)")
    .eq("board_id", board_id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data ?? [];
}

async function getCardWithBoard(
  supabase: SupabaseServerClient,
  card_id: string,
): Promise<{ board_id: string } | null> {
  const { data } = await supabase
    .from("cards")
    .select("board_id")
    .eq("id", card_id)
    .single();
  return data;
}

async function logActivity(
  supabase: SupabaseServerClient,
  board_id: string,
  user_id: string,
  action: string,
  entity_type: string,
  entity_id: string,
  details?: unknown,
): Promise<void> {
  await supabase
    .from("activity_logs")
    .insert({
      board_id,
      user_id,
      action,
      entity_type,
      entity_id,
      details: details as Record<string, unknown>,
    })
    .catch(() => {
      // Silently ignore activity log errors
    });
}

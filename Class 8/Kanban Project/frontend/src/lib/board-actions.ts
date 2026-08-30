"use server";

import { z } from "zod";
import { createServerSupabaseClient, type SupabaseServerClient } from "@/lib/supabase/config";
import {
  createBoardSchema,
  updateBoardSchema,
  deleteBoardSchema,
  updateProfileSchema,
  addBoardMemberSchema,
  updateBoardMemberRoleSchema,
  removeBoardMemberSchema,
  type CreateBoardInput,
  type UpdateBoardInput,
  type DeleteBoardInput,
  type UpdateProfileInput,
  type AddBoardMemberInput,
  type UpdateBoardMemberRoleInput,
  type RemoveBoardMemberInput,
} from "@/lib/validation";
import type { Board, UserProfile, BoardMember } from "@/lib/types";

function validateAndAuth<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors.map((e) => e.message).join(", "));
  }
  return result.data;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error && error.code !== "PGRST116") throw new Error(error.message);
  return data ?? null;
}

export async function createUserProfile(display_name: string): Promise<UserProfile> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("user_profiles")
    .insert({ id: user.id, display_name })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateUserProfile(input: UpdateProfileInput): Promise<UserProfile> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(updateProfileSchema, input);

  const { data, error } = await supabase
    .from("user_profiles")
    .update(validated)
    .eq("id", user.id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getUserBoards(): Promise<Board[]> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("boards")
    .select("*")
    .or(`owner_id.eq.${user.id},id.in.(select board_id from board_members where user_id=${user.id})`)
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createBoard(input: CreateBoardInput): Promise<Board> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(createBoardSchema, input);

  const { data, error } = await supabase
    .from("boards")
    .insert({ owner_id: user.id, ...validated })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Create default columns for the board
  const board = data as Board;
  const columns = [
    { board_id: board.id, title: "Backlog", position: 0 },
    { board_id: board.id, title: "To Do", position: 1 },
    { board_id: board.id, title: "In Progress", position: 2 },
    { board_id: board.id, title: "Review", position: 3 },
    { board_id: board.id, title: "Done", position: 4 },
  ];

  const { error: colError } = await supabase.from("columns").insert(columns);
  if (colError) throw new Error(colError.message);

  return board;
}

export async function updateBoard(input: UpdateBoardInput): Promise<Board> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(updateBoardSchema, input);

  // Check authorization
  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("owner_id")
    .eq("id", validated.id)
    .single();

  if (boardError) throw new Error(boardError.message);
  if (!board || board.owner_id !== user.id) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("boards")
    .update({ title: validated.title, description: validated.description })
    .eq("id", validated.id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteBoard(input: DeleteBoardInput): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(deleteBoardSchema, input);

  // Check authorization (only owner can delete)
  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("owner_id")
    .eq("id", validated.id)
    .single();

  if (boardError) throw new Error(boardError.message);
  if (!board || board.owner_id !== user.id) throw new Error("Unauthorized");

  const { error } = await supabase.from("boards").delete().eq("id", validated.id);
  if (error) throw new Error(error.message);
}

export async function addBoardMember(input: AddBoardMemberInput): Promise<BoardMember> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(addBoardMemberSchema, input);

  // Check authorization (owner or admin)
  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("owner_id")
    .eq("id", validated.board_id)
    .single();

  if (boardError) throw new Error(boardError.message);
  if (!board || board.owner_id !== user.id) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("board_members")
    .insert({ board_id: validated.board_id, user_id: validated.user_id, role: validated.role })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBoardMemberRole(input: UpdateBoardMemberRoleInput): Promise<BoardMember> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(updateBoardMemberRoleSchema, input);

  // Get the member and check authorization
  const { data: member, error: memberError } = await supabase
    .from("board_members")
    .select("board_id")
    .eq("id", validated.id)
    .single();

  if (memberError) throw new Error(memberError.message);

  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("owner_id")
    .eq("id", member.board_id)
    .single();

  if (boardError) throw new Error(boardError.message);
  if (!board || board.owner_id !== user.id) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("board_members")
    .update({ role: validated.role })
    .eq("id", validated.id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function removeBoardMember(input: RemoveBoardMemberInput): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const validated = validateAndAuth(removeBoardMemberSchema, input);

  // Get the member and check authorization
  const { data: member, error: memberError } = await supabase
    .from("board_members")
    .select("board_id")
    .eq("id", validated.id)
    .single();

  if (memberError) throw new Error(memberError.message);

  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("owner_id")
    .eq("id", member.board_id)
    .single();

  if (boardError) throw new Error(boardError.message);
  if (!board || board.owner_id !== user.id) throw new Error("Unauthorized");

  const { error } = await supabase.from("board_members").delete().eq("id", validated.id);
  if (error) throw new Error(error.message);
}

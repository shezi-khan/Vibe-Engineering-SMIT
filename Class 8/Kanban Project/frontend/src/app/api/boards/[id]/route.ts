import { createServerSupabaseClient } from "@/lib/supabase/config";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check if user has access to this board
  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("*")
    .eq("id", id)
    .single();

  if (boardError || !board) {
    return Response.json({ error: "Board not found" }, { status: 404 });
  }

  const isOwner = board.owner_id === user.id;
  const { data: memberData } = await supabase
    .from("board_members")
    .select("id")
    .eq("board_id", id)
    .eq("user_id", user.id)
    .single();

  if (!isOwner && !memberData) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  // Get columns and cards
  const [{ data: columns }, { data: cards }, { data: members }] = await Promise.all([
    supabase.from("columns").select("*").eq("board_id", id).order("position"),
    supabase.from("cards").select("*").eq("board_id", id).order("position"),
    supabase.from("board_members").select("*").eq("board_id", id),
  ]);

  return Response.json({
    board,
    columns: columns ?? [],
    cards: cards ?? [],
    members: members ?? [],
  });
}

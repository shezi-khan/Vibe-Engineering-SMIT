import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Board from "@/components/Board";
import BoardSwitcher from "@/components/BoardSwitcher";
import UserProfile from "@/components/UserProfile";
import type { Card, Column } from "@/lib/types";

export const dynamic = "force-dynamic";

function validateColumn(data: unknown): data is Column {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "board_id" in data &&
    "title" in data &&
    "position" in data &&
    typeof (data as Record<string, unknown>).id === "string" &&
    typeof (data as Record<string, unknown>).board_id === "string" &&
    typeof (data as Record<string, unknown>).title === "string" &&
    typeof (data as Record<string, unknown>).position === "number"
  );
}

function validateCard(data: unknown): data is Card {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "board_id" in data &&
    "column_id" in data &&
    "title" in data &&
    "details" in data &&
    "position" in data &&
    typeof (data as Record<string, unknown>).id === "string" &&
    typeof (data as Record<string, unknown>).board_id === "string" &&
    typeof (data as Record<string, unknown>).column_id === "string" &&
    typeof (data as Record<string, unknown>).title === "string" &&
    typeof (data as Record<string, unknown>).details === "string" &&
    typeof (data as Record<string, unknown>).position === "number"
  );
}

interface PageProps {
  searchParams: Promise<{ board?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const boardId = params.board;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // If no board specified, get the user's first board
  let selectedBoardId = boardId;
  if (!selectedBoardId) {
    const { data: boards } = await supabase
      .from("boards")
      .select("id")
      .or(`owner_id.eq.${user.id},id.in.(select board_id from board_members where user_id=${user.id})`)
      .limit(1);

    if (!boards || boards.length === 0) {
      return (
        <div className="flex flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-navy/10 bg-white px-6 py-4">
            <h1 className="text-xl font-semibold text-navy">Kanban Board</h1>
            <UserProfile />
          </header>
          <main className="flex flex-1 items-center justify-center px-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-navy">No boards yet</h2>
              <p className="text-sm text-muted mt-1">Create your first board to get started.</p>
            </div>
          </main>
        </div>
      );
    }

    selectedBoardId = boards[0].id;
  }

  const [{ data: columns }, { data: cards }] = await Promise.all([
    supabase.from("columns").select("*").eq("board_id", selectedBoardId).order("position"),
    supabase.from("cards").select("*").eq("board_id", selectedBoardId).order("position"),
  ]);

  const validColumns = (columns ?? []).filter(validateColumn);
  const validCards = (cards ?? []).filter(validateCard);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-navy/10 bg-white px-6 py-4 gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-navy">Kanban</h1>
          <BoardSwitcher />
        </div>
        <UserProfile />
      </header>
      <Board initialColumns={validColumns} initialCards={validCards} boardId={selectedBoardId as string} />
    </div>
  );
}
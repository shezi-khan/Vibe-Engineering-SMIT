import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Board from "@/components/Board";
import SignOutButton from "@/components/SignOutButton";
import type { Card, Column } from "@/lib/types";

export const dynamic = "force-dynamic";

function validateColumn(data: unknown): data is Column {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "title" in data &&
    "position" in data &&
    typeof (data as Record<string, unknown>).id === "string" &&
    typeof (data as Record<string, unknown>).title === "string" &&
    typeof (data as Record<string, unknown>).position === "number"
  );
}

function validateCard(data: unknown): data is Card {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "column_id" in data &&
    "title" in data &&
    "details" in data &&
    "position" in data &&
    typeof (data as Record<string, unknown>).id === "string" &&
    typeof (data as Record<string, unknown>).column_id === "string" &&
    typeof (data as Record<string, unknown>).title === "string" &&
    typeof (data as Record<string, unknown>).details === "string" &&
    typeof (data as Record<string, unknown>).position === "number"
  );
}

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: columns }, { data: cards }] = await Promise.all([
    supabase.from("columns").select("*").order("position"),
    supabase.from("cards").select("*").order("position"),
  ]);

  const validColumns = (columns ?? []).filter(validateColumn);
  const validCards = (cards ?? []).filter(validateCard);

  if (validColumns.length === 0) {
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-navy/10 bg-white px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold text-navy">Kanban Board</h1>
            <p className="text-sm text-muted">{user.email}</p>
          </div>
          <SignOutButton />
        </header>
        <main className="flex flex-1 items-center justify-center px-6">
          <div className="text-center text-muted">
            <p className="text-lg">No board found.</p>
            <p className="text-sm mt-1">Please run the database migration to initialize the board.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-navy/10 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold text-navy">Kanban Board</h1>
          <p className="text-sm text-muted">{user.email}</p>
        </div>
        <SignOutButton />
      </header>
      <Board initialColumns={validColumns} initialCards={validCards} />
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Board } from "@/lib/types";

export default function BoardSwitcher() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentBoardId = searchParams.get("board");

  useEffect(() => {
    async function loadBoards() {
      try {
        const response = await fetch("/api/boards");
        if (!response.ok) throw new Error("Failed to load boards");
        const data = await response.json();
        setBoards(data);
      } catch (error) {
        console.error("Error loading boards:", error);
      }
    }

    loadBoards();
  }, []);

  const currentBoard = boards.find((b) => b.id === currentBoardId);
  const displayName = currentBoard?.title || "Select Board";

  const handleSelectBoard = (boardId: string) => {
    router.push(`/?board=${boardId}`);
    setIsOpen(false);
  };

  const handleCreateBoard = () => {
    router.push("/boards/new");
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white border border-navy/20 rounded-lg text-navy font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
      >
        {displayName}
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 w-64 bg-white border border-navy/20 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-navy/10">
            <p className="text-sm text-muted font-medium">Your Boards</p>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {boards.map((board) => (
              <button
                key={board.id}
                onClick={() => handleSelectBoard(board.id)}
                className={`w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors ${
                  board.id === currentBoardId ? "bg-blue/10 text-blue font-medium" : "text-navy"
                }`}
              >
                {board.title}
              </button>
            ))}
          </div>

          <div className="border-t border-navy/10 p-3">
            <button
              onClick={handleCreateBoard}
              className="w-full px-3 py-2 bg-purple text-white rounded-lg font-medium hover:bg-purple/90 transition-colors text-sm"
            >
              New Board
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

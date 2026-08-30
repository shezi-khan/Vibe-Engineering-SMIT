"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBoard } from "@/lib/board-actions";

export default function NewBoardPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Board title is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const board = await createBoard({ title, description });
      router.push(`/?board=${board.id}`);
    } catch (err) {
      setError((err as Error).message || "Failed to create board");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-navy mb-6">Create New Board</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-navy mb-1">
              Board Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Product Development"
              className="w-full px-3 py-2 border border-navy/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy mb-1">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the board..."
              rows={4}
              className="w-full px-3 py-2 border border-navy/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-purple text-white py-2 rounded-lg font-medium hover:bg-purple/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create Board"}
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            className="w-full bg-gray-200 text-navy py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

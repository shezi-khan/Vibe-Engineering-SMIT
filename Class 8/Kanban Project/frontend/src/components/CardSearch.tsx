"use client";

import { useState, useCallback } from "react";
import type { Card } from "@/lib/types";

type Props = {
  boardId: string;
  onResults: (cards: Card[]) => void;
};

export default function CardSearch({ boardId, onResults }: Props) {
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim() && !priority) {
      onResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        board_id: boardId,
      });

      if (query.trim()) params.append("q", query);
      if (priority) params.append("priority", priority);

      const response = await fetch(`/api/search?${params.toString()}`);
      if (!response.ok) throw new Error("Search failed");
      const data = await response.json();
      onResults(data);
    } catch (error) {
      console.error("Error searching:", error);
      onResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, priority, boardId, onResults]);

  const handleClear = () => {
    setQuery("");
    setPriority("");
    onResults([]);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white border border-navy/20 rounded-lg text-navy font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Search
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 w-80 bg-white border border-navy/20 rounded-lg shadow-lg z-50 p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-navy mb-1">Search</label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Card title or details..."
              className="w-full px-3 py-2 border border-navy/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 border border-navy/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue"
            >
              <option value="">All priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="flex-1 px-3 py-2 bg-blue text-white rounded-lg text-sm font-medium hover:bg-blue/90 transition-colors disabled:opacity-50"
            >
              {isLoading ? "Searching..." : "Search"}
            </button>
            <button
              onClick={handleClear}
              className="flex-1 px-3 py-2 bg-gray-200 text-navy rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

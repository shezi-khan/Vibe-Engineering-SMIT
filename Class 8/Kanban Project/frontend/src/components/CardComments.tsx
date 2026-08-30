"use client";

import { useEffect, useState, useCallback } from "react";
import type { Comment } from "@/lib/types";

type Props = {
  cardId: string;
  onClose: () => void;
};

export default function CardComments({ cardId, onClose }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadComments() {
      try {
        const response = await fetch(`/api/comments?card_id=${cardId}`);
        if (!response.ok) throw new Error("Failed to load comments");
        const data = await response.json();
        setComments(data);
      } catch (error) {
        console.error("Error loading comments:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadComments();
  }, [cardId]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newComment.trim()) return;

      setIsSubmitting(true);
      try {
        const response = await fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ card_id: cardId, content: newComment }),
        });

        if (!response.ok) throw new Error("Failed to add comment");
        const data = await response.json();
        setComments((prev) => [data, ...prev]);
        setNewComment("");
      } catch (error) {
        console.error("Error adding comment:", error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [cardId, newComment],
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-96 max-h-96 flex flex-col">
        <div className="flex items-center justify-between border-b border-navy/10 px-6 py-4">
          <h2 className="text-lg font-semibold text-navy">Comments</h2>
          <button
            onClick={onClose}
            className="text-muted hover:text-navy transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <p className="text-sm text-muted text-center py-8">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-sm text-muted text-center py-8">No comments yet</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-muted">{new Date(comment.created_at).toLocaleDateString()}</p>
                <p className="text-sm text-navy mt-1">{comment.content}</p>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-navy/10 p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-3 py-2 border border-navy/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue"
              disabled={isSubmitting}
            />
            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
              className="px-3 py-2 bg-blue text-white rounded-lg text-sm font-medium hover:bg-blue/90 transition-colors disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

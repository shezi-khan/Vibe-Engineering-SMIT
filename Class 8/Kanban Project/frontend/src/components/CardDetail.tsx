"use client";

import { useState } from "react";
import type { Card } from "@/lib/types";
import CardComments from "./CardComments";

type Props = {
  card: Card;
  onClose: () => void;
  onUpdate?: (card: Card) => void;
};

export default function CardDetail({ card, onClose, onUpdate }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [title, setTitle] = useState(card.title);
  const [details, setDetails] = useState(card.details);
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">(card.priority || "medium");

  const handleSave = async () => {
    const updatedCard = { ...card, title, details, priority };
    // Call API to update card
    setIsEditing(false);
    if (onUpdate) onUpdate(updatedCard);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-96 flex flex-col">
          <div className="flex items-center justify-between border-b border-navy/10 px-6 py-4">
            <h2 className="text-lg font-semibold text-navy">Card Details</h2>
            <button
              onClick={onClose}
              className="text-muted hover:text-navy transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {isEditing ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-navy mb-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-navy/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy mb-1">Details</label>
                  <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-navy/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high" | "urgent")}
                    className="w-full px-3 py-2 border border-navy/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 className="text-xl font-bold text-navy">{card.title}</h3>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted">Details</p>
                  <p className="text-sm text-navy mt-1">{card.details || "No details"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted">Priority</p>
                  <p className="text-sm text-navy mt-1 capitalize">{card.priority || "medium"}</p>
                </div>
                {card.due_date && (
                  <div>
                    <p className="text-sm font-medium text-muted">Due Date</p>
                    <p className="text-sm text-navy mt-1">
                      {new Date(card.due_date).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="border-t border-navy/10 px-6 py-4 flex gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex-1 px-4 py-2 bg-blue text-white rounded-lg font-medium hover:bg-blue/90 transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-navy rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex-1 px-4 py-2 bg-blue text-white rounded-lg font-medium hover:bg-blue/90 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => setShowComments(true)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-navy rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Comments
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {showComments && <CardComments cardId={card.id} onClose={() => setShowComments(false)} />}
    </>
  );
}

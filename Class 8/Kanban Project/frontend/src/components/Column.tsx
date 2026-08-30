"use client";

import { useState, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import CardItem from "@/components/CardItem";
import type { Card, Column as ColumnType } from "@/lib/types";

type Props = {
  column: ColumnType;
  cards: Card[];
  onRename: (id: string, title: string) => void;
  onDeleteCard: (id: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
  isMutating?: boolean;
};

export default function Column({
  column,
  cards,
  onRename,
  onDeleteCard,
  onAddCard,
  isMutating = false,
}: Props) {
  const { setNodeRef } = useDroppable({ id: column.id });

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);

  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDetails, setNewDetails] = useState("");
  const [addCardLoading, setAddCardLoading] = useState(false);
  const [renameLoading, setRenameLoading] = useState(false);

  const commitTitle = useCallback(() => {
    setEditingTitle(false);
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== column.title) {
      setRenameLoading(true);
      onRename(column.id, trimmed);
    } else {
      setTitleDraft(column.title);
    }
  }, [column.id, column.title, titleDraft, onRename]);

  const handleTitleBlur = useCallback(() => {
    commitTitle();
  }, [commitTitle]);

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commitTitle();
      }
      if (e.key === "Escape") {
        setTitleDraft(column.title);
        setEditingTitle(false);
      }
    },
    [column.title, commitTitle],
  );

  const submitNewCard = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const title = newTitle.trim();
      if (!title) return;

      setAddCardLoading(true);
      try {
        onAddCard(column.id, title, newDetails.trim());
      } finally {
        setAddCardLoading(false);
        setNewTitle("");
        setNewDetails("");
        setAdding(false);
      }
    },
    [column.id, newTitle, newDetails, onAddCard],
  );

  const handleAddCardClick = useCallback(() => {
    setAdding(true);
  }, []);

  const handleCancelAdd = useCallback(() => {
    setAdding(false);
    setNewTitle("");
    setNewDetails("");
  }, []);

  return (
    <div
      data-testid="column"
      data-column-title={column.title}
      className="flex w-72 shrink-0 flex-col rounded-xl bg-navy/5"
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-accent px-3 py-2.5">
        {editingTitle ? (
          <input
            autoFocus
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            disabled={isMutating || renameLoading}
            aria-label="Column title"
            className="w-full rounded border border-primary bg-white px-1.5 py-0.5 text-sm font-semibold text-navy outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingTitle(true)}
            disabled={isMutating || renameLoading}
            className="truncate text-sm font-semibold text-navy hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={`Rename column "${column.title}"`}
          >
            {column.title}
          </button>
        )}
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs text-muted" aria-label={`${cards.length} cards`}>
          {cards.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex min-h-[4rem] flex-1 flex-col gap-2 p-2"
        aria-label={`Column: ${column.title}`}
        role="list"
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <CardItem key={card.id} card={card} onDelete={onDeleteCard} isMutating={isMutating} />
          ))}
        </SortableContext>
      </div>

      <div className="p-2 pt-0">
        {adding ? (
          <form onSubmit={submitNewCard} className="flex flex-col gap-2 rounded-lg border border-navy/10 bg-white p-2">
            <input
              autoFocus
              placeholder="Card title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              disabled={isMutating || addCardLoading}
              aria-label="Card title"
              className="rounded border border-navy/15 px-2 py-1 text-sm outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <textarea
              placeholder="Details (optional)"
              value={newDetails}
              onChange={(e) => setNewDetails(e.target.value)}
              rows={2}
              disabled={isMutating || addCardLoading}
              aria-label="Card details (optional)"
              className="resize-none rounded border border-navy/15 px-2 py-1 text-sm outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isMutating || addCardLoading || !newTitle.trim()}
                className="rounded bg-secondary px-2.5 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addCardLoading ? "Adding…" : "Add"}
              </button>
              <button
                type="button"
                onClick={handleCancelAdd}
                disabled={isMutating || addCardLoading}
                className="rounded px-2.5 py-1 text-xs text-muted hover:bg-navy/5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={handleAddCardClick}
            disabled={isMutating}
            className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-primary hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={`Add card to ${column.title}`}
          >
            + Add a card
          </button>
        )}
      </div>
    </div>
  );
}
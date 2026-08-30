"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card } from "@/lib/types";

type Props = {
  card: Card;
  onDelete: (id: string) => void;
  isDragging?: boolean;
  isMutating?: boolean;
};

export default function CardItem({ card, onDelete, isDragging = false, isMutating = false }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } =
    useSortable({ id: card.id, disabled: isDragging });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging || isSortableDragging ? 0.4 : 1,
  };

  const isActive = isDragging || isSortableDragging;

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid="card"
      className="group rounded-lg border border-navy/10 bg-white p-3 shadow-sm"
      role="listitem"
      aria-grabbed={isActive}
      aria-roledescription="draggable card"
    >
      <div className="flex items-start justify-between gap-2">
        <div
          {...attributes}
          {...listeners}
          className="min-w-0 flex-1 cursor-grab active:cursor-grabbing"
          tabIndex={0}
          role="button"
          aria-label={`Drag card: ${card.title}`}
        >
          <p className="text-sm font-medium text-navy break-words">{card.title}</p>
          {card.details && (
            <p className="mt-1 text-xs text-muted break-words">{card.details}</p>
          )}
        </div>
        <button
          type="button"
          aria-label={`Delete card: ${card.title}`}
          onClick={() => onDelete(card.id)}
          disabled={isMutating || isActive}
          className="shrink-0 rounded text-muted opacity-0 transition group-hover:opacity-100 hover:text-secondary disabled:opacity-0 disabled:pointer-events-none focus:opacity-100 focus:pointer-events-auto"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
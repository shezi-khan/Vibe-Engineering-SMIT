"use client";

import { useState, useCallback, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import Column from "@/components/Column";
import CardItem from "@/components/CardItem";
import { useToast } from "@/hooks/useToast";
import type { Card, Column as ColumnType } from "@/lib/types";

type Props = {
  initialColumns: ColumnType[];
  initialCards: Card[];
  boardId: string;
};

export function groupByColumn(columns: ColumnType[], cards: Card[]): Record<string, Card[]> {
  const map: Record<string, Card[]> = {};
  for (const col of columns) {
    map[col.id] = cards
      .filter((c) => c.column_id === col.id)
      .sort((a, b) => a.position - b.position);
  }
  return map;
}

export function findContainer(cardsByColumn: Record<string, Card[]>, id: string): string | undefined {
  if (id in cardsByColumn) return id;
  return Object.keys(cardsByColumn).find((colId) =>
    cardsByColumn[colId].some((c) => c.id === id),
  );
}

export default function Board({ initialColumns, initialCards, boardId }: Props) {
  const { toast } = useToast();

  const sortedColumns = useMemo(
    () => [...initialColumns].sort((a, b) => a.position - b.position),
    [initialColumns],
  );

  const initialCardsByColumn = useMemo(
    () => groupByColumn(sortedColumns, initialCards),
    [sortedColumns, initialCards],
  );

  const [columns, setColumns] = useState<ColumnType[]>(sortedColumns);
  const [cardsByColumn, setCardsByColumn] = useState<Record<string, Card[]>>(initialCardsByColumn);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [pendingMutations, setPendingMutations] = useState<Set<string>>(new Set());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const id = event.active.id as string;
    const container = findContainer(cardsByColumn, id);
    if (!container) return;
    setActiveCard(cardsByColumn[container].find((c) => c.id === id) ?? null);
  }, [cardsByColumn]);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = findContainer(cardsByColumn, activeId);
    const overContainer = findContainer(cardsByColumn, overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setCardsByColumn((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const activeIndex = activeItems.findIndex((c) => c.id === activeId);
      const overIndex = overItems.findIndex((c) => c.id === overId);

      if (activeIndex === -1) return prev;

      const movedCard = {
        ...activeItems[activeIndex],
        column_id: overContainer,
      };

      const insertIndex = overIndex >= 0 ? overIndex : overItems.length;

      return {
        ...prev,
        [activeContainer]: activeItems.filter((c) => c.id !== activeId),
        [overContainer]: [
          ...overItems.slice(0, insertIndex),
          movedCard,
          ...overItems.slice(insertIndex),
        ],
      };
    });
  }, [cardsByColumn]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = findContainer(cardsByColumn, activeId);
    const overContainer = findContainer(cardsByColumn, overId);
    if (!activeContainer || !overContainer) return;

    let finalCardsByColumn = cardsByColumn;

    if (activeContainer === overContainer) {
      const items = cardsByColumn[activeContainer];
      const activeIndex = items.findIndex((c) => c.id === activeId);
      const rawOverIndex = items.findIndex((c) => c.id === overId);
      const overIndex = rawOverIndex >= 0 ? rawOverIndex : items.length - 1;

      if (activeIndex !== overIndex && overIndex >= 0) {
        const reordered = arrayMove(items, activeIndex, overIndex);
        finalCardsByColumn = {
          ...cardsByColumn,
          [activeContainer]: reordered,
        };
        setCardsByColumn(finalCardsByColumn);
      }
    }

    const touchedColumns = new Set([activeContainer, overContainer]);
    const updates = [] as { id: string; column_id: string; position: number }[];

    for (const colId of touchedColumns) {
      const items = finalCardsByColumn[colId];
      items.forEach((card, index) => {
        updates.push({ id: card.id, column_id: colId, position: index });
      });
    }

    if (updates.length === 0) return;

    const mutationKey = `drag-${Date.now()}`;
    setPendingMutations((prev) => new Set(prev).add(mutationKey));

    try {
      const response = await fetch("/api/cards/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cards: updates }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to reorder cards");
      }
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
      setCardsByColumn(cardsByColumn);
    } finally {
      setPendingMutations((prev) => {
        const next = new Set(prev);
        next.delete(mutationKey);
        return next;
      });
    }
  }, [cardsByColumn, toast]);

  const handleRenameColumn = useCallback(async (id: string, title: string) => {
    const previous = columns;
    setColumns((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));

    try {
      const response = await fetch("/api/columns/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, title }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to rename column");
      }
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
      setColumns(previous);
    }
  }, [columns, toast]);

  const handleAddCard = useCallback(async (columnId: string, title: string, details: string) => {
    const mutationKey = `add-${columnId}-${Date.now()}`;
    setPendingMutations((prev) => new Set(prev).add(mutationKey));

    try {
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ boardId, columnId, title, details }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to add card");
      }

      const data = await response.json();
      setCardsByColumn((prev) => ({
        ...prev,
        [columnId]: [...(prev[columnId] ?? []), data],
      }));
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
    } finally {
      setPendingMutations((prev) => {
        const next = new Set(prev);
        next.delete(mutationKey);
        return next;
      });
    }
  }, [toast]);

  const handleDeleteCard = useCallback(async (id: string) => {
    const container = findContainer(cardsByColumn, id);
    if (!container) return;

    const previous = cardsByColumn;
    setCardsByColumn((prev) => ({
      ...prev,
      [container]: prev[container].filter((c) => c.id !== id),
    }));

    const mutationKey = `delete-${id}-${Date.now()}`;
    setPendingMutations((prev) => new Set(prev).add(mutationKey));

    try {
      const response = await fetch(`/api/cards/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete card");
      }
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
      setCardsByColumn(previous);
    } finally {
      setPendingMutations((prev) => {
        const next = new Set(prev);
        next.delete(mutationKey);
        return next;
      });
    }
  }, [cardsByColumn, toast]);

  const isMutating = pendingMutations.size > 0;

  return (
    <main className="flex flex-1 gap-4 overflow-x-auto p-6" aria-busy={isMutating}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            cards={cardsByColumn[column.id] ?? []}
            onRename={handleRenameColumn}
            onDeleteCard={handleDeleteCard}
            onAddCard={handleAddCard}
            isMutating={isMutating}
          />
        ))}
        <DragOverlay>
          {activeCard ? (
            <CardItem card={activeCard} onDelete={() => {}} isDragging={true} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </main>
  );
}
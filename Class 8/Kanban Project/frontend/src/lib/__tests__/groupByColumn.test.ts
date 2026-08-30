import { groupByColumn } from "@/components/Board";
import type { Card, Column } from "@/lib/types";

describe("groupByColumn", () => {
  const mockColumns: Column[] = [
    { id: "col-1", board_id: "board-1", title: "Backlog", position: 0, created_at: new Date().toISOString() },
    { id: "col-2", board_id: "board-1", title: "To Do", position: 1, created_at: new Date().toISOString() },
    { id: "col-3", board_id: "board-1", title: "In Progress", position: 2, created_at: new Date().toISOString() },
  ];

  const mockCards: Card[] = [
    { id: "card-1", board_id: "board-1", column_id: "col-1", title: "Card 1", details: "", position: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "card-2", board_id: "board-1", column_id: "col-1", title: "Card 2", details: "Details", position: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "card-3", board_id: "board-1", column_id: "col-2", title: "Card 3", details: "", position: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "card-4", board_id: "board-1", column_id: "col-3", title: "Card 4", details: "", position: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ];

  it("groups cards by column_id", () => {
    const result = groupByColumn(mockColumns, mockCards);

    expect(result["col-1"]).toHaveLength(2);
    expect(result["col-1"][0].id).toBe("card-1");
    expect(result["col-1"][1].id).toBe("card-2");

    expect(result["col-2"]).toHaveLength(1);
    expect(result["col-2"][0].id).toBe("card-3");

    expect(result["col-3"]).toHaveLength(1);
    expect(result["col-3"][0].id).toBe("card-4");
  });

  it("sorts cards by position within each column", () => {
    const unsortedCards: Card[] = [
      { id: "card-1", board_id: "board-1", column_id: "col-1", title: "Card 1", details: "", position: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: "card-2", board_id: "board-1", column_id: "col-1", title: "Card 2", details: "", position: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    ];

    const result = groupByColumn(mockColumns, unsortedCards);

    expect(result["col-1"][0].id).toBe("card-2");
    expect(result["col-1"][1].id).toBe("card-1");
  });

  it("returns empty array for columns with no cards", () => {
    const columnsWithEmpty: Column[] = [...mockColumns, { id: "col-4", board_id: "board-1", title: "Empty", position: 3, created_at: new Date().toISOString() }];
    const result = groupByColumn(columnsWithEmpty, mockCards);

    expect(result["col-4"]).toEqual([]);
  });

  it("ignores cards with unknown column_id", () => {
    const cardsWithUnknown: Card[] = [
      ...mockCards,
      { id: "card-5", board_id: "board-1", column_id: "unknown", title: "Orphan", details: "", position: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    ];

    const result = groupByColumn(mockColumns, cardsWithUnknown);

    expect(Object.keys(result)).toHaveLength(3);
    expect(result["col-1"]).toHaveLength(2);
    expect(result["col-2"]).toHaveLength(1);
    expect(result["col-3"]).toHaveLength(1);
  });

  it("handles empty columns array", () => {
    const result = groupByColumn([], mockCards);
    expect(result).toEqual({});
  });

  it("handles empty cards array", () => {
    const result = groupByColumn(mockColumns, []);
    expect(result["col-1"]).toEqual([]);
    expect(result["col-2"]).toEqual([]);
    expect(result["col-3"]).toEqual([]);
  });
});
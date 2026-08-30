import { groupByColumn } from "@/components/Board";
import type { Card, Column } from "@/lib/types";

describe("groupByColumn", () => {
  const mockColumns: Column[] = [
    { id: "col-1", title: "Backlog", position: 0 },
    { id: "col-2", title: "To Do", position: 1 },
    { id: "col-3", title: "In Progress", position: 2 },
  ];

  const mockCards: Card[] = [
    { id: "card-1", column_id: "col-1", title: "Card 1", details: "", position: 0 },
    { id: "card-2", column_id: "col-1", title: "Card 2", details: "Details", position: 1 },
    { id: "card-3", column_id: "col-2", title: "Card 3", details: "", position: 0 },
    { id: "card-4", column_id: "col-3", title: "Card 4", details: "", position: 0 },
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
      { id: "card-1", column_id: "col-1", title: "Card 1", details: "", position: 1 },
      { id: "card-2", column_id: "col-1", title: "Card 2", details: "", position: 0 },
    ];

    const result = groupByColumn(mockColumns, unsortedCards);

    expect(result["col-1"][0].id).toBe("card-2");
    expect(result["col-1"][1].id).toBe("card-1");
  });

  it("returns empty array for columns with no cards", () => {
    const columnsWithEmpty: Column[] = [...mockColumns, { id: "col-4", title: "Empty", position: 3 }];
    const result = groupByColumn(columnsWithEmpty, mockCards);

    expect(result["col-4"]).toEqual([]);
  });

  it("ignores cards with unknown column_id", () => {
    const cardsWithUnknown: Card[] = [
      ...mockCards,
      { id: "card-5", column_id: "unknown", title: "Orphan", details: "", position: 0 },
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
import {
  commentContentSchema,
  addCommentSchema,
  deleteCommentSchema,
  searchCardsSchema,
} from "@/lib/validation";

describe("Comments and Search Validation", () => {
  describe("commentContentSchema", () => {
    it("accepts valid comments", () => {
      expect(commentContentSchema.parse("Great idea!")).toBe("Great idea!");
    });

    it("rejects empty comments", () => {
      expect(() => commentContentSchema.parse("")).toThrow();
    });

    it("rejects comments over 1000 characters", () => {
      const longComment = "a".repeat(1001);
      expect(() => commentContentSchema.parse(longComment)).toThrow();
    });

    it("trims whitespace", () => {
      expect(commentContentSchema.parse("  Comment  ")).toBe("Comment");
    });
  });

  describe("addCommentSchema", () => {
    it("accepts valid input", () => {
      const result = addCommentSchema.parse({
        card_id: "123e4567-e89b-12d3-a456-426614174000",
        content: "Great work!",
      });
      expect(result.card_id).toBe("123e4567-e89b-12d3-a456-426614174000");
      expect(result.content).toBe("Great work!");
    });

    it("requires card_id", () => {
      expect(() => addCommentSchema.parse({ content: "Comment" })).toThrow();
    });

    it("requires content", () => {
      expect(() =>
        addCommentSchema.parse({
          card_id: "123e4567-e89b-12d3-a456-426614174000",
        })
      ).toThrow();
    });
  });

  describe("deleteCommentSchema", () => {
    it("accepts valid comment ID", () => {
      const id = "550e8400-e29b-41d4-a716-446655440000";
      expect(deleteCommentSchema.parse({ id })).toEqual({ id });
    });

    it("rejects invalid UUID", () => {
      expect(() => deleteCommentSchema.parse({ id: "invalid" })).toThrow();
    });
  });

  describe("searchCardsSchema", () => {
    it("accepts basic search", () => {
      const result = searchCardsSchema.parse({
        board_id: "123e4567-e89b-12d3-a456-426614174000",
        query: "bug fix",
      });
      expect(result.query).toBe("bug fix");
    });

    it("accepts search with priority filter", () => {
      const result = searchCardsSchema.parse({
        board_id: "123e4567-e89b-12d3-a456-426614174000",
        priority: "high",
      });
      expect(result.priority).toBe("high");
    });

    it("accepts search with all filters", () => {
      const result = searchCardsSchema.parse({
        board_id: "123e4567-e89b-12d3-a456-426614174000",
        query: "test",
        priority: "medium",
        assignee_id: "223e4567-e89b-12d3-a456-426614174000",
      });
      expect(result.query).toBe("test");
      expect(result.priority).toBe("medium");
      expect(result.assignee_id).toBe("223e4567-e89b-12d3-a456-426614174000");
    });

    it("rejects invalid priority", () => {
      expect(() =>
        searchCardsSchema.parse({
          board_id: "123e4567-e89b-12d3-a456-426614174000",
          priority: "invalid",
        })
      ).toThrow();
    });

    it("requires board_id", () => {
      expect(() => searchCardsSchema.parse({ query: "test" })).toThrow();
    });
  });
});

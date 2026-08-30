import {
  boardTitleSchema,
  boardDescriptionSchema,
  createBoardSchema,
  updateBoardSchema,
  deleteBoardSchema,
  displayNameSchema,
} from "@/lib/validation";

describe("Board Validation Schemas", () => {
  describe("boardTitleSchema", () => {
    it("accepts valid titles", () => {
      expect(boardTitleSchema.parse("Product Development")).toBe("Product Development");
      expect(boardTitleSchema.parse("Marketing")).toBe("Marketing");
    });

    it("rejects empty titles", () => {
      expect(() => boardTitleSchema.parse("")).toThrow();
    });

    it("rejects titles over 100 characters", () => {
      const longTitle = "a".repeat(101);
      expect(() => boardTitleSchema.parse(longTitle)).toThrow();
    });

    it("trims whitespace", () => {
      expect(boardTitleSchema.parse("  Product  ")).toBe("Product");
    });
  });

  describe("boardDescriptionSchema", () => {
    it("accepts valid descriptions", () => {
      expect(boardDescriptionSchema.parse("A board for development")).toBe(
        "A board for development"
      );
    });

    it("accepts empty descriptions", () => {
      expect(boardDescriptionSchema.parse("")).toBe("");
      expect(boardDescriptionSchema.parse(undefined)).toBe("");
    });

    it("rejects descriptions over 500 characters", () => {
      const longDesc = "a".repeat(501);
      expect(() => boardDescriptionSchema.parse(longDesc)).toThrow();
    });
  });

  describe("createBoardSchema", () => {
    it("accepts valid board creation input", () => {
      const input = {
        title: "New Board",
        description: "A new board",
      };
      expect(createBoardSchema.parse(input)).toEqual(input);
    });

    it("requires title", () => {
      expect(() => createBoardSchema.parse({ description: "A board" })).toThrow();
    });

    it("makes description optional", () => {
      const input = { title: "New Board" };
      const result = createBoardSchema.parse(input);
      expect(result.description).toBe("");
    });
  });

  describe("updateBoardSchema", () => {
    it("accepts valid board update input", () => {
      const input = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        title: "Updated Board",
        description: "Updated description",
      };
      expect(updateBoardSchema.parse(input)).toEqual(input);
    });

    it("requires valid UUID for id", () => {
      expect(() =>
        updateBoardSchema.parse({
          id: "not-a-uuid",
          title: "Board",
        })
      ).toThrow();
    });
  });

  describe("deleteBoardSchema", () => {
    it("accepts valid board ID", () => {
      const id = "550e8400-e29b-41d4-a716-446655440000";
      expect(deleteBoardSchema.parse({ id })).toEqual({ id });
    });

    it("rejects invalid UUID", () => {
      expect(() => deleteBoardSchema.parse({ id: "invalid" })).toThrow();
    });
  });

  describe("displayNameSchema", () => {
    it("accepts valid display names", () => {
      expect(displayNameSchema.parse("John Doe")).toBe("John Doe");
    });

    it("rejects empty names", () => {
      expect(() => displayNameSchema.parse("")).toThrow();
    });

    it("rejects names over 100 characters", () => {
      const longName = "a".repeat(101);
      expect(() => displayNameSchema.parse(longName)).toThrow();
    });

    it("trims whitespace", () => {
      expect(displayNameSchema.parse("  John Doe  ")).toBe("John Doe");
    });
  });
});

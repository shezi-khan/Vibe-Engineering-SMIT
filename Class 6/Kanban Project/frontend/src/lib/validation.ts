import { z } from "zod";

export const columnTitleSchema = z
  .string()
  .min(1, "Column title is required")
  .max(50, "Column title must be 50 characters or less")
  .trim();

export const cardTitleSchema = z
  .string()
  .min(1, "Card title is required")
  .max(100, "Card title must be 100 characters or less")
  .trim();

export const cardDetailsSchema = z
  .string()
  .max(500, "Details must be 500 characters or less")
  .trim()
  .optional()
  .transform((v) => v ?? "");

export const addCardSchema = z.object({
  columnId: z.string().uuid("Invalid column ID"),
  title: cardTitleSchema,
  details: cardDetailsSchema,
});

export const renameColumnSchema = z.object({
  id: z.string().uuid("Invalid column ID"),
  title: columnTitleSchema,
});

export const deleteCardSchema = z.object({
  id: z.string().uuid("Invalid card ID"),
});

export const updateCardPositionSchema = z.object({
  id: z.string().uuid("Invalid card ID"),
  columnId: z.string().uuid("Invalid column ID"),
  position: z.number().int().min(0),
});

export type ColumnTitleInput = z.infer<typeof columnTitleSchema>;
export type CardTitleInput = z.infer<typeof cardTitleSchema>;
export type CardDetailsInput = z.infer<typeof cardDetailsSchema>;
export type AddCardInput = z.infer<typeof addCardSchema>;
export type RenameColumnInput = z.infer<typeof renameColumnSchema>;
export type DeleteCardInput = z.infer<typeof deleteCardSchema>;
export type UpdateCardPositionInput = z.infer<typeof updateCardPositionSchema>;
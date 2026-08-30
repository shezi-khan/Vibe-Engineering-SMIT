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
  boardId: z.string().uuid("Invalid board ID"),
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

// Board schemas
export const boardTitleSchema = z
  .string()
  .min(1, "Board title is required")
  .max(100, "Board title must be 100 characters or less")
  .trim();

export const boardDescriptionSchema = z
  .string()
  .max(500, "Description must be 500 characters or less")
  .trim()
  .optional()
  .transform((v) => v ?? "");

export const createBoardSchema = z.object({
  title: boardTitleSchema,
  description: boardDescriptionSchema,
});

export const updateBoardSchema = z.object({
  id: z.string().uuid("Invalid board ID"),
  title: boardTitleSchema,
  description: boardDescriptionSchema,
});

export const deleteBoardSchema = z.object({
  id: z.string().uuid("Invalid board ID"),
});

// User profile schemas
export const displayNameSchema = z
  .string()
  .min(1, "Display name is required")
  .max(100, "Display name must be 100 characters or less")
  .trim();

export const updateProfileSchema = z.object({
  display_name: displayNameSchema,
  avatar_url: z.string().url().optional(),
});

// Board member schemas
export const boardMemberRoleSchema = z.enum(["viewer", "editor", "admin"]);

export const addBoardMemberSchema = z.object({
  board_id: z.string().uuid("Invalid board ID"),
  user_id: z.string().uuid("Invalid user ID"),
  role: boardMemberRoleSchema,
});

export const updateBoardMemberRoleSchema = z.object({
  id: z.string().uuid("Invalid member ID"),
  role: boardMemberRoleSchema,
});

export const removeBoardMemberSchema = z.object({
  id: z.string().uuid("Invalid member ID"),
});

// Comment schemas
export const commentContentSchema = z
  .string()
  .min(1, "Comment cannot be empty")
  .max(1000, "Comment must be 1000 characters or less")
  .trim();

export const addCommentSchema = z.object({
  card_id: z.string().uuid("Invalid card ID"),
  content: commentContentSchema,
});

export const deleteCommentSchema = z.object({
  id: z.string().uuid("Invalid comment ID"),
});

// Search and filter schemas
export const searchCardsSchema = z.object({
  board_id: z.string().uuid("Invalid board ID"),
  query: z.string().max(100).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignee_id: z.string().uuid().optional(),
  label_id: z.string().uuid().optional(),
  due_date_from: z.string().datetime().optional(),
  due_date_to: z.string().datetime().optional(),
});

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type DeleteBoardInput = z.infer<typeof deleteBoardSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddBoardMemberInput = z.infer<typeof addBoardMemberSchema>;
export type UpdateBoardMemberRoleInput = z.infer<typeof updateBoardMemberRoleSchema>;
export type RemoveBoardMemberInput = z.infer<typeof removeBoardMemberSchema>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;
export type DeleteCommentInput = z.infer<typeof deleteCommentSchema>;
export type SearchCardsInput = z.infer<typeof searchCardsSchema>;
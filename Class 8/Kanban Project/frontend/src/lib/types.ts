export const COLUMN_COUNT = 5;
export const COLUMN_POSITIONS = [0, 1, 2, 3, 4] as const;
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export const MEMBER_ROLES = ['viewer', 'editor', 'admin'] as const;

export type UserProfile = {
  id: string;
  display_name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
};

export type Board = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
};

export type BoardMember = {
  id: string;
  board_id: string;
  user_id: string;
  role: 'viewer' | 'editor' | 'admin';
  joined_at: string;
};

export type Column = {
  id: string;
  board_id: string;
  title: string;
  position: number;
  created_at: string;
};

export type Label = {
  id: string;
  board_id: string;
  name: string;
  color: string;
  created_at: string;
};

export type Card = {
  id: string;
  board_id: string;
  column_id: string;
  title: string;
  details: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  assignee_id?: string;
  position: number;
  created_at: string;
  updated_at: string;
};

export type CardWithLabels = Card & {
  labels: Label[];
};

export type ColumnWithCards = Column & {
  cards: Card[];
};

export type BoardWithData = Board & {
  columns: ColumnWithCards[];
  members: BoardMember[];
  labels: Label[];
};
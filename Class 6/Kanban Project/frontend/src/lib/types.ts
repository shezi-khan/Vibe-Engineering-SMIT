export const COLUMN_COUNT = 5;
export const COLUMN_POSITIONS = [0, 1, 2, 3, 4] as const;

export type Column = {
  id: string;
  title: string;
  position: number;
};

export type Card = {
  id: string;
  column_id: string;
  title: string;
  details: string;
  position: number;
};

export type ColumnWithCards = Column & {
  cards: Card[];
};
/** The user can choose them for a category. */
export const CATEGORY_COLORS = [
  '#900C3F',
  '#ff0000',
  '#F64747',
  '#FF5733',
  '#FFC300',
  '#F5D76E',
  '#DAF7A6',
  '#87D37C',
  '#26A65B',
  '#1ABC9C',
  '#29ABE2',
  '#4183D7',
  '#34495E',
  '#663399',
  '#9B59B6',
  '#D2527F',
  '#8B5E3C',
  '#6C7A89',
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];

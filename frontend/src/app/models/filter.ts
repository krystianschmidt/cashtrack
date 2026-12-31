export interface Filter {
  filterBy: 'income' | 'expense' | 'all';
  sortBy: 'highest' | 'lowest' | 'newest' | 'oldest';
  /** The ID of a category, or null for all of them. */
  category: string | null;
}

export const NO_FILTER: Filter = { filterBy: 'all', sortBy: 'newest', category: null };

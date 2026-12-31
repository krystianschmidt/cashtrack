export interface Category {
  id: string;
  name: string;
  /** Name of an Ionicon. */
  icon: string;
  /** Such as #1a2b3c. */
  color: string;
  /** Planned expenses per month. */
  budget: number | null;
}

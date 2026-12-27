import type { Item, SortMode } from "./types";

const byDate = (a: Item, b: Item) => a.frozenOn.localeCompare(b.frozenOn) || a.id - b.id;
const byName = (a: Item, b: Item) => a.name.localeCompare(b.name, "fr") || byDate(a, b);

export function sortItems(items: Item[], mode: SortMode): Item[] {
  return [...items].sort(mode === "name" ? byName : byDate);
}

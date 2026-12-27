export type Item = { id: number; name: string; quantity: number; frozenOn: string };
export type NewItem = Omit<Item, "id">;
export type SortMode = "oldest" | "name";

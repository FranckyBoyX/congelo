export type Item = { id: number; name: string; quantity: number; frozenOn: string };
// requestId lets the server recognise a retried add and not create it twice.
export type NewItem = Omit<Item, "id"> & { requestId?: string };
export type SortMode = "oldest" | "name";

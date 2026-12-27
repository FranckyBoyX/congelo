import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "./api";
import type { Item, NewItem } from "./types";

const LOAD_FAILED = "Impossible de joindre le congélo.";
const SAVE_FAILED = "Le changement n'a pas été enregistré.";
const GONE = "Cet aliment n'existe plus.";
const NOT_EMPTY = "Il en reste. Rien n'a été supprimé.";

export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  // One request at a time, so an older answer can never overwrite a newer one.
  const enqueue = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const result = queue.current.then(task);
    queue.current = result;
    return result;
  }, []);

  // A ref as well as state: queued tasks need the current value.
  const hasList = useRef(false);

  const fetchItems = useCallback(async () => {
    setItems(await api.list());
    hasList.current = true;
    setLoaded(true);
  }, []);

  const reload = useCallback(
    () =>
      enqueue(async () => {
        try {
          await fetchItems();
          setError(null);
        } catch {
          setError(LOAD_FAILED);
        }
      }),
    [enqueue, fetchItems],
  );

  // Resolves to whether the change was saved. Never rejects, so the queue keeps going.
  const change = useCallback(
    (task: () => Promise<void | string>): Promise<boolean> =>
      enqueue(async () => {
        try {
          const warning = await task();
          setError(warning || null);
          return true;
        } catch (caught) {
          const status = caught instanceof ApiError ? caught.status : 0;
          if (status === 404 || status === 409) {
            setError(status === 404 ? GONE : NOT_EMPTY);
            await fetchItems().catch(() => setError(LOAD_FAILED));
          } else {
            // The reply may be all that was lost, so show what the server really has.
            setError(SAVE_FAILED);
            await fetchItems().catch(() => {});
          }
          return false;
        }
      }),
    [enqueue, fetchItems],
  );

  useEffect(() => {
    reload();
    const onVisible = () => {
      if (document.visibilityState === "visible") reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  const add = useCallback(
    (item: NewItem) =>
      change(async () => {
        const created = await api.add(item);
        if (hasList.current) {
          // A retried add can return a batch that a reload already listed.
          setItems((all) => [...all.filter((other) => other.id !== created.id), created]);
          return;
        }
        // Without a first load, appending would show a nearly empty freezer.
        return fetchItems().catch(() => LOAD_FAILED);
      }),
    [change, fetchItems],
  );

  const adjust = useCallback(
    async (id: number, delta: 1 | -1) => {
      await change(async () => {
        const updated = await api.adjust(id, delta);
        setItems((all) => all.map((item) => (item.id === id ? updated : item)));
      });
    },
    [change],
  );

  const remove = useCallback(
    async (id: number) => {
      await change(async () => {
        await api.remove(id);
        setItems((all) => all.filter((item) => item.id !== id));
      });
    },
    [change],
  );

  return { items, loaded, error, add, adjust, remove };
}

import { useState } from "react";
import { AddForm } from "./AddForm";
import { ItemRow } from "./ItemRow";
import { sortItems } from "./sort";
import type { SortMode } from "./types";
import { useItems } from "./useItems";

export function App() {
  const { items, loaded, error, add, adjust, remove } = useItems();
  const [adding, setAdding] = useState(false);
  const [sort, setSort] = useState<SortMode>("oldest");

  return (
    <main>
      <header>
        <h1>Congélo</h1>
        <button className="link" onClick={() => setSort(sort === "oldest" ? "name" : "oldest")}>
          {sort === "oldest" ? "↕ Plus anciens" : "↕ Nom"}
        </button>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {loaded && items.length === 0 && <p className="empty">Le congélo est vide.</p>}
      <ul>
        {sortItems(items, sort).map((item) => (
          <ItemRow key={item.id} item={item} onAdjust={adjust} onRemove={remove} />
        ))}
      </ul>
      <button className="fab" aria-label="Ajouter un aliment" onClick={() => setAdding(true)}>+</button>
      {adding && <AddForm onSubmit={add} onClose={() => setAdding(false)} error={error} />}
    </main>
  );
}

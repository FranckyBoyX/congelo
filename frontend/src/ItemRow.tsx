import { formatDate } from "./dates";
import type { Item } from "./types";

type Props = {
  item: Item;
  onAdjust: (id: number, delta: 1 | -1) => void;
  onRemove: (id: number) => void;
};

export function ItemRow({ item, onAdjust, onRemove }: Props) {
  return (
    <li>
      <div className="info">
        <span className="name">{item.name}</span>
        <div className="date">Congelé le {formatDate(item.frozenOn)}</div>
      </div>
      {item.quantity === 0 && (
        <button className="trash" aria-label={`Supprimer : ${item.name}`} onClick={() => onRemove(item.id)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" />
          </svg>
        </button>
      )}
      <div className="step">
        <button aria-label={`Enlever un : ${item.name}`} disabled={item.quantity === 0}
          onClick={() => onAdjust(item.id, -1)}>−</button>
        <b>{item.quantity}</b>
        <button aria-label={`Ajouter un : ${item.name}`} onClick={() => onAdjust(item.id, 1)}>+</button>
      </div>
    </li>
  );
}

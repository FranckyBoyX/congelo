import { type FormEvent, useRef, useState } from "react";
import { todayLocal } from "./dates";
import type { NewItem } from "./types";

type Props = {
  onSubmit: (item: NewItem) => Promise<boolean>;
  onClose: () => void;
  error: string | null;
};

export function AddForm({ onSubmit, onClose, error }: Props) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [frozenOn, setFrozenOn] = useState(() => todayLocal());
  const [pending, setPending] = useState(false);
  // State updates too late to stop a second submit in the same tick.
  const sending = useRef(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current || !name.trim()) return;
    sending.current = true;
    setPending(true);
    const saved = await onSubmit({ name: name.trim(), quantity, frozenOn });
    sending.current = false;
    setPending(false);
    if (saved) onClose();
  }

  return (
    <form className="add" onSubmit={submit}>
      <header>
        <h1>Ajouter</h1>
        <button type="button" className="link" onClick={onClose}>Annuler</button>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="fields">
        <label>
          Nom
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Lasagne"
            maxLength={60} required autoFocus autoComplete="off" />
        </label>
        <span className="label">Quantité</span>
        <div className="step">
          <button type="button" aria-label="Moins" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
          <b data-testid="quantity">{quantity}</b>
          <button type="button" aria-label="Plus" onClick={() => setQuantity((q) => Math.min(999, q + 1))}>+</button>
        </div>
        <label>
          Date de congélation
          <input type="date" value={frozenOn} onChange={(e) => setFrozenOn(e.target.value)} required />
        </label>
      </div>
      <button className="save" disabled={pending}>Mettre au congélo</button>
    </form>
  );
}

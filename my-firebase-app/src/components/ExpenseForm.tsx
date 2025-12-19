import React, { useState, useEffect } from "react";
import type { Participant } from "../types/Participant";

interface Props {
  participants: Participant[];
  currentUserId: string;
  onAdd: (
    concept: string,
    amount: number,
    paidById: string,
    splitWithIds: string[]
  ) => void;
}

const ExpenseForm: React.FC<Props> = ({
  participants,
  currentUserId,
  onAdd,
}) => {
  const [concept, setConcept] = useState("");
  const [amount, setAmount] = useState(0);
  const [paidById, setPaidById] = useState(currentUserId);
  const [splitWithIds, setSplitWithIds] = useState<string[]>([]);

  useEffect(() => {
    setSplitWithIds(participants.map((p) => p.id));
  }, [participants]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept || amount <= 0 || splitWithIds.length === 0) return;

    onAdd(concept, amount, paidById, splitWithIds);

    setConcept("");
    setAmount(0);
    setPaidById(currentUserId);
    setSplitWithIds(participants.map((p) => p.id));
  };

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <div className="form-row">
        <label>Concepto:</label>
        <input
          type="text"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Coste:</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
      </div>

      <div className="form-row">
        <label>Pagado por:</label>
        <select value={paidById} onChange={(e) => setPaidById(e.target.value)}>
          {participants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label>Dividido entre:</label>
        <div className="checkbox-group">
          {participants.map((p) => (
            <label key={p.id}>
              <input
                type="checkbox"
                checked={splitWithIds.includes(p.id)}
                onChange={() =>
                  setSplitWithIds((ids) =>
                    ids.includes(p.id)
                      ? ids.filter((x) => x !== p.id)
                      : [...ids, p.id]
                  )
                }
              />
              {p.name}
            </label>
          ))}
        </div>
      </div>

      <button type="submit" className="submit-btn">
        Añadir gasto
      </button>
    </form>
  );
};

export default ExpenseForm;

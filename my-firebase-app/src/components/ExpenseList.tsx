import React, { useState } from "react";
import type { Expense } from "../types/Expense";
import type { Participant } from "../types/Participant";

interface Props {
  expenses: Expense[];
  participants: Participant[];
  onDelete: (expenseId: string) => void;
  onEdit: (expense: Expense) => void;
}

const ExpenseList: React.FC<Props> = ({
  expenses,
  participants,
  onDelete,
  onEdit,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);

  const toggleSplit = (id: string) => {
    if (!editExpense) return;
    const current = editExpense.splitWithIds;
    const newSplit = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    setEditExpense({ ...editExpense, splitWithIds: newSplit });
  };

  return (
    <div>
      {expenses.map((e) => {
        const paidBy = participants.find((p) => p.id === e.paidById);
        const paidByName = paidBy ? paidBy.name : "Desconocido";

        const splitNames = e.splitWithIds
          .map(
            (id) => participants.find((p) => p.id === id)?.name || "Desconocido"
          )
          .join(", ");

        if (editingId === e.id && editExpense) {
          return (
            <div key={e.id} style={{ marginBottom: 6 }}>
              <input
                type="text"
                value={editExpense.concept}
                onChange={(ev) =>
                  setEditExpense({ ...editExpense, concept: ev.target.value })
                }
                style={{ width: 120, marginRight: 6 }}
              />
              <input
                type="number"
                value={editExpense.amount}
                onChange={(ev) =>
                  setEditExpense({
                    ...editExpense,
                    amount: Number(ev.target.value),
                  })
                }
                style={{ width: 60, marginRight: 6 }}
              />
              <select
                value={editExpense.paidById}
                onChange={(ev) =>
                  setEditExpense({ ...editExpense, paidById: ev.target.value })
                }
                style={{ marginRight: 6 }}
              >
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <span style={{ marginRight: 6 }}>
                Entre:{" "}
                {participants.map((p) => (
                  <label key={p.id} style={{ marginRight: 4 }}>
                    <input
                      type="checkbox"
                      checked={editExpense.splitWithIds.includes(p.id)}
                      onChange={() => toggleSplit(p.id)}
                    />{" "}
                    {p.name}
                  </label>
                ))}
              </span>
              <button
                onClick={() => {
                  onEdit(editExpense);
                  setEditingId(null);
                  setEditExpense(null);
                }}
                style={{ marginRight: 4 }}
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setEditingId(null);
                  setEditExpense(null);
                }}
              >
                Cancelar
              </button>
            </div>
          );
        }

        return (
          <div key={e.id} style={{ marginBottom: 6 }}>
            {e.concept} – {e.amount} € Pagado por: {paidByName} Dividir entre:{" "}
            {splitNames}
            <button
              onClick={() => {
                setEditingId(e.id!);
                setEditExpense(e);
              }}
              style={{ marginLeft: 6 }}
            >
              Editar
            </button>
            <button onClick={() => onDelete(e.id!)} style={{ marginLeft: 6 }}>
              Eliminar
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ExpenseList;

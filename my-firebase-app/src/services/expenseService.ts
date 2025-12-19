import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import type { Expense } from "../types/Expense";

export const getExpenses = async (projectId: string): Promise<Expense[]> => {
  const snapshot = await getDocs(
    collection(db, `projects/${projectId}/expenses`)
  );
  return snapshot.docs.map(
    (d) => ({ id: d.id, ...(d.data() as any) } as Expense)
  );
};

export const addExpense = async (
  projectId: string,
  concept: string,
  amount: number,
  paidById: string,
  splitWithIds: string[],
  createdBy: string
): Promise<string> => {
  const docRef = await addDoc(
    collection(db, `projects/${projectId}/expenses`),
    {
      concept,
      amount,
      paidById,
      splitWithIds,
      createdBy,
      createdAt: new Date(),
    }
  );
  return docRef.id;
};

export const deleteExpense = async (
  projectId: string,
  expenseId: string
): Promise<void> => {
  await deleteDoc(doc(db, `projects/${projectId}/expenses`, expenseId));
};

export const updateExpense = async (
  projectId: string,
  expenseId: string,
  updates: Partial<Expense>
): Promise<void> => {
  await updateDoc(
    doc(db, `projects/${projectId}/expenses`, expenseId),
    updates
  );
};

export const fixExpensesAfterParticipantsUpdate = async (
  projectId: string,
  validIds: string[]
) => {
  const snapshot = await getDocs(
    collection(db, `projects/${projectId}/expenses`)
  );

  for (const docSnap of snapshot.docs) {
    const e = docSnap.data() as Expense;

    if (!validIds.includes(e.paidById)) {
      await deleteDoc(docSnap.ref);
      continue;
    }
    const cleaned = e.splitWithIds.filter((id) => validIds.includes(id));
    if (cleaned.length !== e.splitWithIds.length) {
      await updateDoc(docSnap.ref, { splitWithIds: cleaned });
    }
  }
};

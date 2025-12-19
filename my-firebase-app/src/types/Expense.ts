export interface Expense {
  id?: string;
  concept: string;
  amount: number;
  paidById: string;
  splitWithIds: string[];
  createdBy: string;
  createdAt?: any;
}

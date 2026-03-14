export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description: string;
}

export const CATEGORIES = {
  income: [
    'Allowance',
    'Salary',
    'Gift',
    'Investment',
    'Other Income'
  ],
  expense: [
    'Food & Drinks',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Health',
    'Education',
    'Other Expense'
  ]
};

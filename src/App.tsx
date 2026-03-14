/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  PieChart as PieChartIcon,
  History,
  PhilippinePeso,
  X
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Transaction, TransactionType, CATEGORIES } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const STORAGE_KEY = 'peso_tracker_transactions';

const COLORS = [
  '#10b981', // emerald-500
  '#3b82f6', // blue-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
];

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Load data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setTransactions(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse transactions', e);
      }
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const totals = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      income,
      expenses,
      savings: income - expenses
    };
  }, [transactions]);

  const chartData = useMemo(() => {
    const data: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        data[t.category] = (data[t.category] || 0) + t.amount;
      });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type,
      amount: Number(amount),
      category,
      description,
      date
    };

    setTransactions([newTransaction, ...transactions]);
    resetForm();
    setIsFormOpen(false);
  };

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setType('expense');
    setCategory(CATEGORIES.expense[0]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-stone-900 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex justify-between items-end border-b border-stone-300 pb-6">
          <div>
            <h1 className="text-4xl font-serif italic font-bold tracking-tight">PesoTracker</h1>
            <p className="text-stone-500 uppercase tracking-widest text-xs mt-1">Daily Allowance & Expenses</p>
          </div>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="bg-stone-900 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform active:scale-95"
          >
            <Plus size={24} />
          </button>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200"
          >
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <TrendingUp size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Total Income</span>
            </div>
            <div className="text-3xl font-mono font-bold">
              ₱{totals.income.toLocaleString()}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200"
          >
            <div className="flex items-center gap-2 text-rose-600 mb-2">
              <TrendingDown size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Total Expenses</span>
            </div>
            <div className="text-3xl font-mono font-bold">
              ₱{totals.expenses.toLocaleString()}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={cn(
              "p-6 rounded-3xl shadow-sm border transition-colors",
              totals.savings >= 0 ? "bg-stone-900 text-white border-stone-900" : "bg-rose-50 text-rose-900 border-rose-200"
            )}
          >
            <div className="flex items-center gap-2 mb-2 opacity-80">
              <Wallet size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Net Savings</span>
            </div>
            <div className="text-3xl font-mono font-bold">
              ₱{totals.savings.toLocaleString()}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chart Section */}
          <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-stone-200">
            <div className="flex items-center gap-2 mb-6">
              <PieChartIcon size={20} className="text-stone-400" />
              <h2 className="font-serif italic text-xl font-bold">Expense Analysis</h2>
            </div>
            <div className="h-[300px] w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => `₱${value.toLocaleString()}`}
                      contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-stone-400 space-y-2">
                  <PieChartIcon size={48} strokeWidth={1} />
                  <p className="text-sm">No expenses to analyze yet</p>
                </div>
              )}
            </div>
          </section>

          {/* History Section */}
          <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-stone-200 flex flex-col">
            <div className="flex items-center gap-2 mb-6">
              <History size={20} className="text-stone-400" />
              <h2 className="font-serif italic text-xl font-bold">Recent Transactions</h2>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[400px] space-y-4 pr-2 custom-scrollbar">
              <AnimatePresence initial={false}>
                {transactions.length > 0 ? (
                  transactions.map((t) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="group flex items-center justify-between p-4 rounded-2xl bg-stone-50 hover:bg-stone-100 transition-colors border border-stone-100"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center",
                          t.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                        )}>
                          {t.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{t.category}</p>
                          <p className="text-xs text-stone-500">{format(new Date(t.date), 'MMM dd, yyyy')}</p>
                          {t.description && <p className="text-xs text-stone-400 italic mt-0.5">{t.description}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={cn(
                          "font-mono font-bold",
                          t.type === 'income' ? "text-emerald-600" : "text-rose-600"
                        )}>
                          {t.type === 'income' ? '+' : '-'}₱{t.amount.toLocaleString()}
                        </span>
                        <button 
                          onClick={() => deleteTransaction(t.id)}
                          className="text-stone-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-stone-400 py-12 space-y-2">
                    <History size={48} strokeWidth={1} />
                    <p className="text-sm">Your transaction history is empty</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-serif italic font-bold">New Transaction</h2>
                  <button 
                    onClick={() => setIsFormOpen(false)}
                    className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleAddTransaction} className="space-y-6">
                  {/* Type Selector */}
                  <div className="flex p-1 bg-stone-100 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => {
                        setType('expense');
                        setCategory(CATEGORIES.expense[0]);
                      }}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2",
                        type === 'expense' ? "bg-white text-rose-600 shadow-sm" : "text-stone-500"
                      )}
                    >
                      <Minus size={16} /> Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setType('income');
                        setCategory(CATEGORIES.income[0]);
                      }}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2",
                        type === 'income' ? "bg-white text-emerald-600 shadow-sm" : "text-stone-500"
                      )}
                    >
                      <Plus size={16} /> Income
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 ml-2">Amount (PHP)</label>
                      <div className="relative">
                        <PhilippinePeso size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          autoFocus
                          type="number"
                          required
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-12 pr-4 py-4 bg-stone-50 border-none rounded-2xl focus:ring-2 focus:ring-stone-900 transition-all font-mono text-xl"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 ml-2">Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full px-4 py-4 bg-stone-50 border-none rounded-2xl focus:ring-2 focus:ring-stone-900 transition-all text-sm appearance-none"
                        >
                          {CATEGORIES[type].map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 ml-2">Date</label>
                        <input
                          type="date"
                          required
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full px-4 py-4 bg-stone-50 border-none rounded-2xl focus:ring-2 focus:ring-stone-900 transition-all text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 ml-2">Description (Optional)</label>
                      <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What was this for?"
                        className="w-full px-4 py-4 bg-stone-50 border-none rounded-2xl focus:ring-2 focus:ring-stone-900 transition-all text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-5 bg-stone-900 text-white rounded-[1.5rem] font-bold shadow-xl hover:bg-stone-800 transition-colors active:scale-95"
                  >
                    Add {type === 'income' ? 'Income' : 'Expense'}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e5e0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d1ca;
        }
      `}</style>
    </div>
  );
}

import React, { createContext, useState, useEffect, useContext } from 'react';

// Initial Mock Data
const initialTransactions = [
  { id: '1', date: '2023-11-01', amount: 3200, category: 'Salary', type: 'income', name: 'Tech Corp Inc' },
  { id: '2', date: '2023-11-03', amount: 120, category: 'Groceries', type: 'expense', name: 'Whole Foods' },
  { id: '3', date: '2023-11-05', amount: 45, category: 'Utilities', type: 'expense', name: 'Electric Bill' },
  { id: '4', date: '2023-11-10', amount: 15, category: 'Entertainment', type: 'expense', name: 'Netflix' },
  { id: '5', date: '2023-11-12', amount: 60, category: 'Dining', type: 'expense', name: 'Starbucks' },
  { id: '6', date: '2023-11-15', amount: 200, category: 'Freelance', type: 'income', name: 'Upwork Project' },
  { id: '7', date: '2023-11-20', amount: 80, category: 'Groceries', type: 'expense', name: 'Trader Joe\'s' },
  { id: '8', date: '2023-11-25', amount: 1500, category: 'Rent', type: 'expense', name: 'Apartment' },
];

const FinanceContext = createContext();

export const useFinance = () => useContext(FinanceContext);

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const FinanceProvider = ({ children }) => {
  const [role, setRole] = useState('viewer'); // 'viewer' or 'admin'
  const [theme, setTheme] = useState('dark');
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Theme management
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Initial load containing async logic (Mock API Fetch)
  useEffect(() => {
    const fetchTransactions = async () => {
      setIsLoading(true);
      await delay(800); // Simulate network latency
      const saved = localStorage.getItem('finance_transactions');
      if (saved) {
        setTransactions(JSON.parse(saved));
      } else {
        setTransactions(initialTransactions);
        localStorage.setItem('finance_transactions', JSON.stringify(initialTransactions));
      }
      setIsLoading(false);
    };
    
    fetchTransactions();
  }, []);

  const addTransaction = async (transaction) => {
    if (role !== 'admin') return;
    setIsSaving(true);
    await delay(600); // Simulate network latency
    const newTx = { ...transaction, id: Date.now().toString() };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('finance_transactions', JSON.stringify(updated));
    setIsSaving(false);
  };

  const deleteTransaction = async (id) => {
    if (role !== 'admin') return;
    setIsSaving(true);
    await delay(400); // Simulate network latency
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    localStorage.setItem('finance_transactions', JSON.stringify(updated));
    setIsSaving(false);
  };

  // Derived state
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const totalBalance = totalIncome - totalExpense;

  const value = {
    role,
    setRole,
    theme,
    toggleTheme,
    transactions,
    addTransaction,
    deleteTransaction,
    totalIncome,
    totalExpense,
    totalBalance,
    isLoading,
    isSaving
  };

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  );
};

import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingDown, TrendingUp, Lightbulb, Loader2 } from 'lucide-react';
import './Dashboard.css';

const Insights = () => {
  const { transactions, isLoading, theme } = useFinance();

  const monthlyData = useMemo(() => {
    const months = {};
    transactions.forEach(t => {
      const date = new Date(t.date);
      const monthKey = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      
      if (!months[monthKey]) {
         months[monthKey] = { name: monthKey, income: 0, expense: 0 };
      }
      if (t.type === 'income') months[monthKey].income += t.amount;
      else months[monthKey].expense += t.amount;
    });

    // Sort chronologically
    return Object.values(months).sort((a, b) => {
       const dateA = new Date(a.name);
       const dateB = new Date(b.name);
       return dateA - dateB;
    });
  }, [transactions]);

  const topCategories = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
    
    return Object.entries(grouped)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);
  }, [transactions]);

  const totalExpense = topCategories.reduce((acc, c) => acc + c.amount, 0);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="spinner accent-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="insights-page animate-fade-in">
      <h1 className="page-title">Financial Insights</h1>

      <div className="grid grid-cols-3 gap-6 mb-8 stagger-1">
        {topCategories.map((category, idx) => (
          <div key={category.name} className="summary-card glass-panel">
            <div className={`card-icon ${idx === 0 ? 'expense-icon' : idx === 1 ? 'balance-icon' : 'income-icon'}`}>
              <TrendingDown size={24} />
            </div>
            <div className="card-info" style={{ width: '100%' }}>
              <span className="card-label">#{idx + 1} Spending: {category.name}</span>
              <h2 className="card-value" style={{ fontSize: '1.25rem' }}>${category.amount.toLocaleString()}</h2>
              <div style={{ background: 'var(--border-color)', height: '4px', width: '100%', borderRadius: '4px', marginTop: '8px' }}>
                <div style={{ 
                  background: idx === 0 ? 'var(--accent-danger)' : idx === 1 ? 'var(--accent-primary)' : 'var(--accent-success)', 
                  height: '100%', 
                  borderRadius: '4px', 
                  width: `${totalExpense > 0 ? (category.amount / totalExpense) * 100 : 0}%` 
                }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-card glass-panel stagger-2 mb-8">
        <h3>Monthly Income vs Expenses</h3>
        <div className="chart-container" style={{ height: '350px', marginTop: '1rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#E2E8F0'} vertical={false} />
              <XAxis dataKey="name" stroke={theme === 'dark' ? '#94A3B8' : '#64748B'} fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke={theme === 'dark' ? '#94A3B8' : '#64748B'} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
              <RechartsTooltip 
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
                contentStyle={{ backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF', borderColor: theme === 'dark' ? '#334155' : '#E2E8F0', borderRadius: '8px' }}
                itemStyle={{ color: '#6366F1' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
              <Bar dataKey="income" name="Income" fill="#10B981" radius={[4, 4, 0, 0]} barSize={24} />
              <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="insights-section glass-panel stagger-3">
        <h3>Observation</h3>
        <div className="insight-item flex items-center gap-4 mt-4">
          <div className="insight-icon alert-bg" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)' }}>
             <Lightbulb className="accent-primary" />
          </div>
          <div>
            <p className="insight-title">Your Spending Patterns</p>
            <p className="insight-desc">
              Your top 3 expenses ({topCategories.map(c => c.name).join(', ')}) make up a significant portion of your financial outflow.
              Consider allocating budgets for these categories to maximize your monthly savings rate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Insights;

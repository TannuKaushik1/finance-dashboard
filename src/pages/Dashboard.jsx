import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Wallet, TrendingUp, TrendingDown, CreditCard, Droplets, Coffee, MonitorPlay, Home, Monitor } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import './Dashboard.css';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const categoryIconMap = {
  'Salary': <Wallet size={20} />,
  'Freelance': <Monitor size={20} />,
  'Groceries': <CreditCard size={20} />,
  'Utilities': <Droplets size={20} />,
  'Entertainment': <MonitorPlay size={20} />,
  'Dining': <Coffee size={20} />,
  'Rent': <Home size={20} />
};

const Dashboard = () => {
  const { totalIncome, totalExpense, totalBalance, transactions, theme } = useFinance();

  // Prepare data for line chart (Balance Trend mock)
  const balanceData = useMemo(() => {
    // Sort transactions by date ascending
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    let currentBalance = 0;
    const dataPoints = [];
    
    // Group by date to show trend
    const grouped = sorted.reduce((acc, t) => {
      if (!acc[t.date]) acc[t.date] = { income: 0, expense: 0 };
      if (t.type === 'income') acc[t.date].income += t.amount;
      else acc[t.date].expense += t.amount;
      return acc;
    }, {});

    Object.keys(grouped).forEach(date => {
      currentBalance += grouped[date].income - grouped[date].expense;
      dataPoints.push({
        date: date.substring(8, 10) + '/' + date.substring(5, 7), // DD/MM format
        balance: currentBalance,
      });
    });

    return dataPoints;
  }, [transactions]);

  // Prepare data for pie chart (Spending Breakdown)
  const expenseData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
    
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // Insights
  const highestExpenseCategory = expenseData.length > 0 
    ? expenseData.reduce((prev, current) => (prev.value > current.value) ? prev : current).name 
    : 'None';

  return (
    <div className="dashboard-page animate-fade-in">
      <h1 className="page-title">Dashboard Overview</h1>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8 stagger-1">
        <div className="summary-card glass-panel">
          <div className="card-icon balance-icon"><Wallet size={24} /></div>
          <div className="card-info">
            <span className="card-label">Total Balance</span>
            <h2 className="card-value">${totalBalance.toLocaleString()}</h2>
          </div>
        </div>
        <div className="summary-card glass-panel">
          <div className="card-icon income-icon"><TrendingUp size={24} /></div>
          <div className="card-info">
            <span className="card-label">Total Income</span>
            <h2 className="card-value">${totalIncome.toLocaleString()}</h2>
          </div>
        </div>
        <div className="summary-card glass-panel">
          <div className="card-icon expense-icon"><TrendingDown size={24} /></div>
          <div className="card-info">
            <span className="card-label">Total Expenses</span>
            <h2 className="card-value">${totalExpense.toLocaleString()}</h2>
          </div>
        </div>
      </div>

      {/* Visualizations Row */}
      <div className="grid grid-cols-2 gap-6 mb-8 stagger-2">
        <div className="chart-card glass-panel">
          <h3>Balance Trend</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={balanceData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#E2E8F0'} vertical={false} />
                <XAxis dataKey="date" stroke={theme === 'dark' ? '#94A3B8' : '#64748B'} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={theme === 'dark' ? '#94A3B8' : '#64748B'} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF', borderColor: theme === 'dark' ? '#334155' : '#E2E8F0', borderRadius: '8px' }}
                  itemStyle={{ color: '#6366F1' }}
                />
                <Line type="monotone" dataKey="balance" stroke="#6366F1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card glass-panel flex flex-col">
          <h3>Spending Breakdown</h3>
          <div className="chart-container flex-1 flex justify-center items-center">
            {expenseData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {expenseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                     contentStyle={{ backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF', borderColor: theme === 'dark' ? '#334155' : '#E2E8F0', borderRadius: '8px' }}
                     formatter={(value) => `$${value}`}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
                <div className="text-muted">No expenses recorded yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Insights Section */}
      <div className="insights-section glass-panel stagger-3">
        <h3>Smart Insights</h3>
        <div className="insights-grid mt-4">
          <div className="insight-item flex items-center gap-4">
            <div className="insight-icon alert-bg"><TrendingDown className="accent-danger" /></div>
            <div>
              <p className="insight-title">Highest Spending Category</p>
              <p className="insight-desc">You've spent the most on <strong>{highestExpenseCategory}</strong> this period.</p>
            </div>
          </div>
          <div className="insight-item flex items-center gap-4">
            <div className="insight-icon success-bg"><TrendingUp className="accent-success" /></div>
            <div>
              <p className="insight-title">Savings Rate</p>
              <p className="insight-desc">You are saving <strong>{totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0}%</strong> of your income.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

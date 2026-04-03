import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Search, Plus, Filter, ArrowUpDown, Trash2, X, Download, FileJson, FileSpreadsheet, Loader2 } from 'lucide-react';
import { format, isWithinInterval } from 'date-fns';
import './Transactions.css';

const Transactions = () => {
  const { transactions, role, addTransaction, deleteTransaction, isLoading, isSaving } = useFinance();
  
  // Filtering & Sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTx, setNewTx] = useState({ name: '', amount: '', category: 'Groceries', type: 'expense', date: new Date().toISOString().split('T')[0] });

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Process data based on all filters
  const processedTransactions = useMemo(() => {
    let filterable = [...transactions];

    if (searchTerm) {
      filterable = filterable.filter(t => 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filterable = filterable.filter(t => t.type === typeFilter);
    }

    if (dateRange.start && dateRange.end) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      filterable = filterable.filter(t => {
        const d = new Date(t.date);
        return d >= start && d <= end;
      });
    } else if (dateRange.start) {
      const start = new Date(dateRange.start);
      filterable = filterable.filter(t => new Date(t.date) >= start);
    } else if (dateRange.end) {
      const end = new Date(dateRange.end);
      filterable = filterable.filter(t => new Date(t.date) <= end);
    }

    filterable.sort((a, b) => {
      if (sortConfig.key === 'amount') {
        return sortConfig.direction === 'asc' ? a.amount - b.amount : b.amount - a.amount;
      }
      if (sortConfig.key === 'date') {
        return sortConfig.direction === 'asc' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date);
      }
      return 0;
    });

    return filterable;
  }, [transactions, searchTerm, typeFilter, sortConfig, dateRange]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newTx.name || !newTx.amount) return;
    await addTransaction({
      ...newTx,
      amount: parseFloat(newTx.amount)
    });
    setIsModalOpen(false);
    setNewTx({ name: '', amount: '', category: 'Groceries', type: 'expense', date: new Date().toISOString().split('T')[0] });
  };

  // Exports
  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(processedTransactions, null, 2));
    const node = document.createElement('a');
    node.setAttribute("href", dataStr);
    node.setAttribute("download", "finance_transactions.json");
    document.body.appendChild(node);
    node.click();
    node.remove();
  };

  const downloadCSV = () => {
    if (processedTransactions.length === 0) return;
    const headers = ["Date", "Description", "Category", "Amount", "Type"];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + processedTransactions.map(e => `${e.date},"${e.name}",${e.category},${e.amount},${e.type}`).join("\n");
      
    const node = document.createElement('a');
    node.setAttribute("href", encodeURI(csvContent));
    node.setAttribute("download", "finance_transactions.csv");
    document.body.appendChild(node);
    node.click();
    node.remove();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="spinner accent-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="transactions-page animate-fade-in relative">
      {/* Saving Overlay Overlay */}
      {isSaving && (
         <div className="saving-overlay flex items-center justify-center">
            <div className="glass-panel saving-toast flex items-center gap-3">
              <Loader2 className="spinner" size={24} />
              <span>Saving changes...</span>
            </div>
         </div>
      )}

      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Transactions</h1>
        
        <div className="flex gap-3">
          <div className="dropdown">
            <button className="btn btn-secondary dropdown-trigger">
              <Download size={18} /> Export
            </button>
            <div className="dropdown-menu glass-panel">
               <button onClick={downloadCSV} className="dropdown-item"><FileSpreadsheet size={16}/> CSV</button>
               <button onClick={downloadJSON} className="dropdown-item"><FileJson size={16}/> JSON</button>
            </div>
          </div>

          {role === 'admin' && (
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
              <Plus size={18} />
              <span>Add Transaction</span>
            </button>
          )}
        </div>
      </div>

      <div className="controls-container glass-panel flex flex-col gap-4 mb-6 stagger-1">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div className="search-bar flex items-center flex-1 min-w-[200px] max-w-sm">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search descriptions/categories..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filters flex items-center flex-wrap gap-4">
            <div className="filter-group flex items-center gap-2">
               <label className="text-muted text-sm whitespace-nowrap">Date:</label>
               <input type="date" className="input-field filter-date" value={dateRange.start} onChange={(e) => setDateRange({...dateRange, start: e.target.value})} />
               <span className="text-muted text-sm">to</span>
               <input type="date" className="input-field filter-date" value={dateRange.end} onChange={(e) => setDateRange({...dateRange, end: e.target.value})} />
            </div>

            <div className="filter-group flex items-center gap-2">
              <Filter size={16} className="text-muted" />
              <select 
                value={typeFilter} 
                onChange={(e) => setTypeFilter(e.target.value)}
                className="input-field filter-select"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="table-container glass-panel stagger-2">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => requestSort('date')} className="sortable-header">
                <div className="flex items-center gap-2">Date <ArrowUpDown size={14} /></div>
              </th>
              <th>Description</th>
              <th>Category</th>
              <th onClick={() => requestSort('amount')} className="sortable-header">
                 <div className="flex items-center gap-2">Amount <ArrowUpDown size={14} /></div>
              </th>
              {role === 'admin' && <th className="text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {processedTransactions.length > 0 ? (
              processedTransactions.map((t) => (
                <tr key={t.id}>
                  <td className="text-muted">{format(new Date(t.date), 'MMM dd, yyyy')}</td>
                  <td className="font-medium">{t.name}</td>
                  <td>
                    <span className="badge" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                      {t.category}
                    </span>
                  </td>
                  <td>
                    <span className={t.type === 'income' ? 'text-success font-semibold' : 'text-danger font-semibold'}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  {role === 'admin' && (
                    <td className="text-right">
                      <button className="btn-icon danger-hover" onClick={() => deleteTransaction(t.id)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={role === 'admin' ? 5 : 4} className="text-center empty-state py-8 text-muted">
                  No transactions found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay flex items-center justify-center">
          <div className="modal-content glass-panel animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2>Add Transaction</h2>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              <div className="input-group">
                <label className="input-label">Description / Name</label>
                <input required type="text" className="input-field" value={newTx.name} onChange={(e) => setNewTx({...newTx, name: e.target.value})} placeholder="e.g. Salary, Groceries" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="input-label">Amount ($)</label>
                  <input required type="number" min="0.01" step="0.01" className="input-field" value={newTx.amount} onChange={(e) => setNewTx({...newTx, amount: e.target.value})} />
                </div>
                <div className="input-group">
                  <label className="input-label">Date</label>
                  <input required type="date" className="input-field" value={newTx.date} onChange={(e) => setNewTx({...newTx, date: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="input-label">Type</label>
                  <select className="input-field" value={newTx.type} onChange={(e) => setNewTx({...newTx, type: e.target.value})}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select className="input-field" value={newTx.category} onChange={(e) => setNewTx({...newTx, category: e.target.value})}>
                    <option value="Salary">Salary</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Rent">Rent</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Dining">Dining</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? <Loader2 size={18} className="spinner" /> : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;

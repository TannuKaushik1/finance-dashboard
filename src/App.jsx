import React, { useState } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Insights from './pages/Insights';
import './styles/index.css';

const AppContent = () => {
  const [currentPath, setCurrentPath] = useState('dashboard');

  return (
    <div className="app-container">
      <Sidebar currentPath={currentPath} onNavigate={setCurrentPath} />
      <div className="main-content">
        <Header />
        <main className="page-container">
          {currentPath === 'dashboard' && <Dashboard />}
          {currentPath === 'transactions' && <Transactions />}
          {currentPath === 'insights' && <Insights />}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}

export default App;

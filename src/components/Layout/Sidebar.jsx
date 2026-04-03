import React from 'react';
import { LayoutDashboard, Receipt, Settings, PieChart, LogOut, CodeSquare } from 'lucide-react';
import './Layout.css';

const Sidebar = ({ currentPath, onNavigate }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'insights', label: 'Insights', icon: PieChart },
  ];

  return (
    <div className="sidebar glass-panel">
      <div className="sidebar-brand">
        <CodeSquare className="brand-icon" size={28} />
        <h2>FinDash</h2>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button 
            key={item.id}
            className={`nav-item flex items-center gap-4 ${currentPath === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item flex items-center gap-4">
          <Settings size={20} />
          <span>Settings</span>
        </button>
        <button className="nav-item flex items-center gap-4">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

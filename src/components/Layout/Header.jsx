import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Sun, Moon, UserCircle, ChevronDown } from 'lucide-react';
import './Layout.css';

const Header = () => {
  const { role, setRole, theme, toggleTheme } = useFinance();

  return (
    <header className="top-header glass-panel flex justify-between items-center">
      <div className="header-search">
         <h2 className="header-title">Welcome back!</h2>
         <p className="header-subtitle">Here's what's happening with your finances today.</p>
      </div>

      <div className="header-actions flex items-center gap-6">
        <div className="role-selector flex items-center gap-2">
          <span className="input-label">Role:</span>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            className="input-field select-role"
          >
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button onClick={toggleTheme} className="btn-icon" aria-label="Toggle Theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="user-profile flex items-center gap-2">
          <UserCircle size={32} className="avatar-icon"/>
          <div className="user-info">
            <span className="user-name">Alex M.</span>
            <span className="user-role badge badge-warning">{role}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

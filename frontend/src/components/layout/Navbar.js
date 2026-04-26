import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">💰 SpendSmart</div>
      <div className="navbar-links">
        <NavLink to="/dashboard"    className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
        <NavLink to="/transactions" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Transactions</NavLink>
        <NavLink to="/budgets"      className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Budgets</NavLink>
        <NavLink to="/reports"      className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Reports</NavLink>
      </div>
      <div className="navbar-right">
        <span className="navbar-user">Hi, {user?.name?.split(' ')[0]}</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;

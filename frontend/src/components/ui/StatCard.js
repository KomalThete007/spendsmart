import React from 'react';
import './StatCard.css';

const StatCard = ({ label, value, sub, color }) => (
  <div className={`stat-card ${color || ''}`}>
    <p className="stat-label">{label}</p>
    <p className="stat-value">{value}</p>
    {sub && <p className="stat-sub">{sub}</p>}
  </div>
);

export default StatCard;

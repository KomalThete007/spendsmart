import React, { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { getMonthlySummary, getTransactions } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/ui/StatCard';
import { formatCurrency, currentMonth, monthLabel, formatDate } from '../utils/helpers';
import './Dashboard.css';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#185fa5','#1D9E75','#EF9F27','#D85A30','#3C3489','#712b13','#085041','#633806'];

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary]  = useState(null);
  const [recent,  setRecent]   = useState([]);
  const [loading, setLoading]  = useState(true);
  const month = currentMonth();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [s, t] = await Promise.all([
          getMonthlySummary(month),
          getTransactions({ month }),
        ]);
        setSummary(s.data);
        setRecent(t.data.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [month]);

  if (loading) return <p className="loading">Loading dashboard...</p>;

  const categories = summary?.byCategory || {};
  const chartData = {
    labels: Object.keys(categories),
    datasets: [{
      data: Object.values(categories),
      backgroundColor: COLORS,
      borderWidth: 0,
    }],
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted text-sm">{monthLabel(month)}</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Income"  value={formatCurrency(summary?.totalIncome  || 0, user?.currency)} color="green" />
        <StatCard label="Total Expenses" value={formatCurrency(summary?.totalExpense || 0, user?.currency)} color="red" />
        <StatCard label="Balance"        value={formatCurrency(summary?.balance      || 0, user?.currency)} color="blue" />
      </div>

      <div className="dash-bottom">
        <div className="dash-chart-wrap">
          <h2>Spending by Category</h2>
          {Object.keys(categories).length > 0 ? (
            <div className="chart-container">
              <Doughnut data={chartData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '65%' }} />
            </div>
          ) : (
            <p className="empty-msg">No expense data this month.</p>
          )}
        </div>

        <div className="dash-recent">
          <h2>Recent Transactions</h2>
          {recent.length === 0 ? (
            <p className="empty-msg">No transactions yet this month.</p>
          ) : (
            <ul className="recent-list">
              {recent.map(t => (
                <li key={t._id} className="recent-item">
                  <div>
                    <p className="recent-category">{t.category}</p>
                    <p className="text-sm text-muted">{t.note || formatDate(t.date)}</p>
                  </div>
                  <span className={`recent-amount ${t.type}`}>
                    {t.type === 'expense' ? '−' : '+'}{formatCurrency(t.amount, user?.currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title,
} from 'chart.js';
import { getTrend, getMonthlySummary } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, currentMonth, lastNMonths } from '../utils/helpers';
import './Reports.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

const COLORS = ['#185fa5','#1D9E75','#EF9F27','#D85A30','#3C3489','#712b13','#085041','#633806'];

const Reports = () => {
  const { user } = useAuth();
  const [trend,   setTrend]   = useState([]);
  const [summary, setSummary] = useState(null);
  const [month,   setMonth]   = useState(currentMonth());
  const [loading, setLoading] = useState(true);
  const months = lastNMonths(6);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [t, s] = await Promise.all([getTrend(), getMonthlySummary(month)]);
        setTrend(t.data);
        setSummary(s.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [month]);

  const barData = {
    labels: trend.map(m => m.label),
    datasets: [
      { label: 'Income',  data: trend.map(m => m.income),  backgroundColor: '#1D9E75', borderRadius: 6 },
      { label: 'Expense', data: trend.map(m => m.expense), backgroundColor: '#D85A30', borderRadius: 6 },
    ],
  };

  const categories = summary?.byCategory || {};
  const doughnutData = {
    labels: Object.keys(categories),
    datasets: [{ data: Object.values(categories), backgroundColor: COLORS, borderWidth: 0 }],
  };

  const barOptions = {
    responsive: true,
    plugins: { legend: { position: 'top' } },
    scales: { x: { grid: { display: false } }, y: { grid: { color: '#f3f4f6' } } },
  };

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>Reports</h1>
        <select value={month} onChange={e => setMonth(e.target.value)}>
          {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </div>

      {loading ? <p className="loading">Loading reports...</p> : (
        <>
          <div className="report-summary">
            <div className="rsummary-item green">
              <p className="rsummary-label">Income</p>
              <p className="rsummary-val">{formatCurrency(summary?.totalIncome || 0, user?.currency)}</p>
            </div>
            <div className="rsummary-item red">
              <p className="rsummary-label">Expenses</p>
              <p className="rsummary-val">{formatCurrency(summary?.totalExpense || 0, user?.currency)}</p>
            </div>
            <div className="rsummary-item blue">
              <p className="rsummary-label">Balance</p>
              <p className="rsummary-val">{formatCurrency(summary?.balance || 0, user?.currency)}</p>
            </div>
          </div>

          <div className="reports-charts">
            <div className="report-card">
              <h2>Income vs Expenses — Last 6 Months</h2>
              <Bar data={barData} options={barOptions} />
            </div>

            <div className="report-card">
              <h2>Category Breakdown</h2>
              {Object.keys(categories).length > 0 ? (
                <div className="doughnut-wrap">
                  <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
                </div>
              ) : (
                <p className="empty-msg">No expense data for this month.</p>
              )}
            </div>
          </div>

          {Object.keys(categories).length > 0 && (
            <div className="category-table-wrap">
              <h2>Category Details</h2>
              <table className="category-table">
                <thead>
                  <tr><th>Category</th><th>Amount</th><th>% of Total</th></tr>
                </thead>
                <tbody>
                  {Object.entries(categories)
                    .sort((a, b) => b[1] - a[1])
                    .map(([cat, amt]) => (
                      <tr key={cat}>
                        <td>{cat}</td>
                        <td>{formatCurrency(amt, user?.currency)}</td>
                        <td>{summary?.totalExpense ? Math.round((amt / summary.totalExpense) * 100) : 0}%</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;

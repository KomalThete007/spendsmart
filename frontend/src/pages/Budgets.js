import React, { useEffect, useState, useCallback } from 'react';
import { getBudgets, upsertBudget, deleteBudget, getMonthlySummary } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, currentMonth, monthLabel } from '../utils/helpers';
import './Budgets.css';

const EXPENSE_CATS = ['Food', 'Rent', 'Transport', 'Entertainment', 'Shopping', 'Health', 'Utilities', 'Other'];

const Budgets = () => {
  const { user } = useAuth();
  const [budgets, setBudgets]   = useState([]);
  const [spending, setSpending] = useState({});
  const [form, setForm]         = useState({ category: '', limit: '' });
  const [saving, setSaving]     = useState(false);
  const month = currentMonth();

  const load = useCallback(async () => {
    try {
      const [b, s] = await Promise.all([getBudgets(month), getMonthlySummary(month)]);
      setBudgets(b.data);
      setSpending(s.data.byCategory || {});
    } catch (e) { console.error(e); }
  }, [month]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category || !form.limit) return;
    setSaving(true);
    try {
      await upsertBudget({ category: form.category, limit: Number(form.limit), month });
      setForm({ category: '', limit: '' });
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this budget?')) return;
    await deleteBudget(id);
    load();
  };

  const getPercent = (cat, limit) => {
    const spent = spending[cat] || 0;
    return Math.min(Math.round((spent / limit) * 100), 100);
  };

  const getBarColor = (pct) => {
    if (pct >= 100) return '#D85A30';
    if (pct >= 80) return '#EF9F27';
    return '#1D9E75';
  };

  return (
    <div className="budgets-page">
      <div className="page-header">
        <div>
          <h1>Budgets</h1>
          <p className="text-muted text-sm">{monthLabel(month)}</p>
        </div>
      </div>

      <div className="budgets-layout">
        <div className="budget-form-wrap">
          <h2>Set Budget</h2>
          <form onSubmit={handleSubmit} className="budget-form">
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                <option value="">Select category</option>
                {EXPENSE_CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Monthly Limit ({user?.currency})</label>
              <input type="number" value={form.limit} onChange={e => setForm({ ...form, limit: e.target.value })} placeholder="e.g. 5000" min="1" required />
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Budget'}
            </button>
          </form>
        </div>

        <div className="budget-list-wrap">
          <h2>This Month's Budgets</h2>
          {budgets.length === 0 ? (
            <p className="empty-msg">No budgets set for this month.</p>
          ) : (
            <div className="budget-list">
              {budgets.map(b => {
                const spent = spending[b.category] || 0;
                const pct   = getPercent(b.category, b.limit);
                const over  = spent > b.limit;
                return (
                  <div key={b._id} className="budget-item">
                    <div className="budget-item-header">
                      <span className="budget-cat">{b.category}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`budget-pct ${over ? 'over' : ''}`}>{pct}%</span>
                        <button className="del-btn" onClick={() => handleDelete(b._id)}>✕</button>
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: getBarColor(pct) }} />
                    </div>
                    <div className="budget-amounts">
                      <span className={over ? 'over' : ''}>{formatCurrency(spent, user?.currency)} spent</span>
                      <span className="text-muted">of {formatCurrency(b.limit, user?.currency)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Budgets;

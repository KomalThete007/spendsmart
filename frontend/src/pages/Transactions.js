import React, { useEffect, useState, useCallback } from 'react';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import TransactionForm from '../components/ui/TransactionForm';
import { formatCurrency, formatDate, lastNMonths, currentMonth } from '../utils/helpers';
import './Transactions.css';

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters]  = useState({ month: currentMonth(), type: '', category: '' });

  const months = lastNMonths(6);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.month)    params.month    = filters.month;
      if (filters.type)     params.type     = filters.type;
      if (filters.category) params.category = filters.category;
      const { data } = await getTransactions(params);
      setTransactions(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      if (editing) {
        await updateTransaction(editing._id, form);
        setEditing(null);
      } else {
        await createTransaction(form);
        setShowForm(false);
      }
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    load();
  };

  const filterHandle = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="txn-page">
      <div className="page-header">
        <h1>Transactions</h1>
        <button className="btn-add" onClick={() => { setShowForm(true); setEditing(null); }}>+ Add Transaction</button>
      </div>

      {(showForm && !editing) && (
        <div className="form-panel">
          <h2>New Transaction</h2>
          <TransactionForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} loading={saving} />
        </div>
      )}

      <div className="filters">
        <select name="month" value={filters.month} onChange={filterHandle}>
          {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <select name="type" value={filters.type} onChange={filterHandle}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select name="category" value={filters.category} onChange={filterHandle}>
          <option value="">All categories</option>
          {['Food','Rent','Transport','Entertainment','Shopping','Health','Utilities','Salary','Freelance','Other']
            .map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? <p className="loading">Loading...</p> : (
        <div className="txn-list">
          {transactions.length === 0 ? (
            <p className="empty-msg">No transactions found.</p>
          ) : transactions.map(t => (
            <div key={t._id} className="txn-row">
              {editing?._id === t._id ? (
                <div style={{ width: '100%' }}>
                  <TransactionForm initial={t} onSubmit={handleSubmit} onCancel={() => setEditing(null)} loading={saving} />
                </div>
              ) : (
                <>
                  <div className={`txn-type-dot ${t.type}`} />
                  <div className="txn-info">
                    <span className="txn-category">{t.category}</span>
                    {t.note && <span className="txn-note">{t.note}</span>}
                  </div>
                  <span className="txn-date">{formatDate(t.date)}</span>
                  <span className={`txn-amount ${t.type}`}>
                    {t.type === 'expense' ? '−' : '+'}{formatCurrency(t.amount, user?.currency)}
                  </span>
                  <div className="txn-actions">
                    <button onClick={() => setEditing(t)}>Edit</button>
                    <button className="del" onClick={() => handleDelete(t._id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Transactions;

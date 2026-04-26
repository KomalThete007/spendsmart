import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './TransactionForm.css';

const DEFAULT = { type: 'expense', amount: '', category: '', note: '', date: new Date().toISOString().split('T')[0] };

const TransactionForm = ({ onSubmit, initial, onCancel, loading }) => {
  const { user } = useAuth();
  const [form, setForm] = useState(DEFAULT);

  useEffect(() => {
    if (initial) {
      setForm({
        type: initial.type,
        amount: initial.amount,
        category: initial.category,
        note: initial.note || '',
        date: initial.date?.split('T')[0] || DEFAULT.date,
      });
    } else {
      setForm(DEFAULT);
    }
  }, [initial]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.amount || !form.category) return;
    onSubmit(form);
  };

  const expenseCategories = ['Food', 'Rent', 'Transport', 'Entertainment', 'Shopping', 'Health', 'Utilities', 'Other'];
  const incomeCategories  = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];
  const categories = form.type === 'income' ? incomeCategories : expenseCategories;

  return (
    <form className="txn-form" onSubmit={submit}>
      <div className="txn-type-toggle">
        <button type="button" className={form.type === 'expense' ? 'active expense' : ''} onClick={() => setForm({ ...form, type: 'expense', category: '' })}>Expense</button>
        <button type="button" className={form.type === 'income'  ? 'active income'  : ''} onClick={() => setForm({ ...form, type: 'income',  category: '' })}>Income</button>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Amount ({user?.currency || 'INR'})</label>
          <input type="number" name="amount" value={form.amount} onChange={handle} placeholder="0" min="1" required />
        </div>
        <div className="form-group">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handle} required>
            <option value="">Select...</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Date</label>
          <input type="date" name="date" value={form.date} onChange={handle} required />
        </div>
        <div className="form-group">
          <label>Note (optional)</label>
          <input type="text" name="note" value={form.note} onChange={handle} placeholder="e.g. Lunch with team" />
        </div>
      </div>

      <div className="form-actions">
        {onCancel && <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : initial ? 'Update' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;

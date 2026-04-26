import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await registerUser(form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">💰 SpendSmart</div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Start tracking your expenses today</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="auth-group">
            <label>Full Name</label>
            <input type="text" name="name" value={form.name} onChange={handle} placeholder="Ravi Sharma" required />
          </div>
          <div className="auth-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handle} placeholder="you@email.com" required />
          </div>
          <div className="auth-group">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={handle} placeholder="Min. 6 characters" minLength={6} required />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

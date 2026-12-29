import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = mode === 'login' ? await login(form.email, form.password) : await register(form);
      if (user.role === 'admin' && redirect === '/') navigate('/admin');
      else navigate(redirect);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 w-full">
      <div className="bg-white border border-hairline rounded-2xl p-8">
        <h1 className="text-2xl font-bold tracking-tight mb-1">
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </h1>
        <p className="text-sm text-slate mb-6">
          {mode === 'login'
            ? 'Access your Nordfeld orders and saved details.'
            : 'Register for faster checkout and order tracking.'}
        </p>

        {error && (
          <div className="p-3.5 mb-4 rounded-xl border border-signal bg-signal/5 text-xs font-mono text-signal">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate mb-1.5">Full Name</label>
              <input
                required
                className="input-field"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate mb-1.5">Email</label>
            <input
              required
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate mb-1.5">Password</label>
            <input
              required
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate mb-1.5">Phone (Optional)</label>
              <input
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Register Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-hairline text-sm text-slate flex justify-between items-center">
          <span>{mode === 'login' ? 'New to Nordfeld?' : 'Already registered?'}</span>
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="text-sm text-ink font-semibold hover:text-signal transition-colors"
          >
            {mode === 'login' ? 'Create Account' : 'Sign In'}
          </button>
        </div>

        <div className="mt-5 p-4 bg-alabaster border border-hairline rounded-xl font-mono text-xs text-slate space-y-1">
          <div className="text-ink font-semibold">Demo Accounts</div>
          <div>Admin: admin@nordfeld.store / Admin123!</div>
          <div>Customer: elena.rostova@example.com / Customer123!</div>
        </div>
      </div>
    </div>
  );
}

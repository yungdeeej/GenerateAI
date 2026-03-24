import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register({ onAuth }) {
  const [form, setForm] = useState({ email: '', password: '', fullName: '', inviteCode: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      onAuth(data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.08) 0%, #08080D 70%)' }}>
      <div className="card-raised w-full max-w-md p-8 space-y-6">
        <div className="text-center">
          <h1 className="font-display font-bold text-2xl tracking-wide">
            EduAd <span className="text-accent">Studio</span>
          </h1>
          <p className="text-text-secondary text-sm mt-2">Create your account</p>
        </div>

        {error && <div className="bg-error/10 text-error text-sm rounded-lg p-3">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input type="text" value={form.fullName} onChange={e => update('fullName', e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={form.email} onChange={e => update('email', e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" value={form.password} onChange={e => update('password', e.target.value)} className="input-field" required minLength={6} />
          </div>
          <div>
            <label className="label">Invite Code</label>
            <input type="text" value={form.inviteCode} onChange={e => update('inviteCode', e.target.value)} className="input-field" required placeholder="Ask your admin for the invite code" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

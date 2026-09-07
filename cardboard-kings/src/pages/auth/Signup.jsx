import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authFetch } from '../../api';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // NCB Signup requires name, email, password
    const res = await authFetch('sign-up/email', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });

    if (res.status === 'success') {
      localStorage.setItem('user_id', res.data.user.id);
      navigate('/');
      window.location.reload();
    } else {
      setError(res.error || 'Signup failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-kingdom-black px-4">
      <div className="max-w-md w-full bg-deep-charcoal border border-border-gray p-8 rounded-xl">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-premium-white mb-2 tracking-wider uppercase">Join The Kingdom</h1>
          <p className="text-muted-gray font-mono text-sm uppercase tracking-widest">Create your collector profile</p>
        </div>

        {error && (
          <div className="bg-alert-red/10 border border-alert-red text-alert-red p-4 rounded mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-mono uppercase text-muted-gray mb-2 tracking-widest">Full Name</label>
            <input
              type="text"
              required
              className="w-full bg-kingdom-black border border-border-gray text-premium-white px-4 py-3 focus:border-royal-gold outline-none transition-colors"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-muted-gray mb-2 tracking-widest">Email Address</label>
            <input
              type="email"
              required
              className="w-full bg-kingdom-black border border-border-gray text-premium-white px-4 py-3 focus:border-royal-gold outline-none transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-muted-gray mb-2 tracking-widest">Password</label>
            <input
              type="password"
              required
              className="w-full bg-kingdom-black border border-border-gray text-premium-white px-4 py-3 focus:border-royal-gold outline-none transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-royal-gold text-kingdom-black font-display text-xl tracking-wider py-4 hover:bg-premium-white transition-colors disabled:opacity-50"
          >
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <p className="mt-8 text-center text-muted-gray text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-royal-gold hover:text-premium-white transition-colors">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
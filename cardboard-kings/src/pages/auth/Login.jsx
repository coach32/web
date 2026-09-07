import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authFetch, dataFetch } from '../../api';
import SEO from '../../components/SEO';
import SafeIcon from '../../common/SafeIcon';
import logger from '../../utils/logger';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authFetch('sign-in/email', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (res?.status === 'success' && res.data?.user) {
        localStorage.setItem('user_id', res.data.user.id);
        logger.info('User login successful', { userId: res.data.user.id });
        
        // Check if user is an admin for immediate redirection if needed
        const adminRes = await dataFetch(`read/admin_users?user_id=${res.data.user.id}`);
        if (adminRes?.status === 'success' && (adminRes.data ?? []).length > 0) {
          navigate('/admin');
        } else {
          navigate(from, { replace: true });
        }
      } else {
        setError(res?.error || 'Authentication failure. Verify credentials.');
        logger.warn('Login attempt failed', { email });
      }
    } catch (err) {
      setError('Connection to the kingdom was interrupted.');
      logger.error('Login exception', { error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authFetch('forget-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail })
      });

      if (res?.status === 'success') {
        setForgotSuccess(true);
        logger.info('Password reset requested', { email: forgotEmail });
      } else {
        setError(res?.error || 'Failed to initiate reset.');
      }
    } catch (err) {
      setError('Communication with the vault failed.');
    } finally {
      setLoading(false);
    }
  };

  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-kingdom-black flex items-center justify-center px-4 py-24">
        <SEO title="Password Recovery" />
        <div className="max-w-md w-full bg-card-surface border border-border-gray p-10 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-royal-gold" />
          
          <h2 className="text-3xl font-display text-premium-white text-center mb-8 uppercase tracking-widest">Recovery</h2>
          
          {forgotSuccess ? (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-success-green/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <SafeIcon name="Mail" className="w-8 h-8 text-success-green" />
              </div>
              <p className="text-muted-gray font-mono text-sm leading-relaxed">
                If the email exists in our records, a royal scroll for password recovery has been dispatched.
              </p>
              <button 
                onClick={() => setShowForgotPassword(false)}
                className="w-full py-4 border border-border-gray text-premium-white font-mono uppercase tracking-widest hover:bg-white hover:text-kingdom-black transition-all"
              >
                Back to Entry
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Royal Email</label>
                <input 
                  required 
                  type="email" 
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-kingdom-black border border-border-gray p-4 text-premium-white focus:border-royal-gold outline-none transition-all"
                />
              </div>

              {error && <p className="text-xs text-alert-red font-mono uppercase text-center">{error}</p>}

              <button 
                disabled={loading}
                className="w-full py-4 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50"
              >
                {loading ? 'Dispatching...' : 'Dispatch Recovery Scroll'}
              </button>

              <button 
                type="button"
                onClick={() => setShowForgotPassword(false)}
                className="w-full text-center text-[10px] font-mono text-muted-gray uppercase tracking-widest hover:text-royal-gold"
              >
                Back to Entry
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kingdom-black flex items-center justify-center px-4 py-24">
      <SEO title="Vault Entry" />
      <div className="max-w-md w-full bg-card-surface border border-border-gray p-10 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-royal-gold" />
        
        <h2 className="text-3xl font-display text-premium-white text-center mb-8 uppercase tracking-widest">Vault Entry</h2>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Royal Email</label>
            <input 
              required 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-kingdom-black border border-border-gray p-4 text-premium-white focus:border-royal-gold outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Secret Key</label>
              <button 
                type="button" 
                onClick={() => setShowForgotPassword(true)}
                className="text-[9px] font-mono text-royal-gold uppercase hover:text-white"
              >
                Forgotten?
              </button>
            </div>
            <input 
              required 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-kingdom-black border border-border-gray p-4 text-premium-white focus:border-royal-gold outline-none transition-all"
            />
          </div>

          {error && <p className="text-xs text-alert-red font-mono uppercase text-center">{error}</p>}

          <button 
            disabled={loading}
            className="w-full py-4 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Gain Entry'}
          </button>
        </form>

        <div className="mt-12 text-center">
          <p className="text-xs font-mono text-muted-gray uppercase tracking-widest">
            New to the Kingdom? <Link to="/signup" className="text-royal-gold hover:text-white">Enlist Now</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
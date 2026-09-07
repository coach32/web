import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SafeIcon from '../common/SafeIcon';
import { publicDataFetch } from '../api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const res = await publicDataFetch('create/newsletter_signups', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });

      if (res?.status === 'success') {
        setStatus('success');
        setMessage('WELCOME TO THE KINGDOM.');
        setEmail('');
      } else {
        const errorMsg = res?.error || '';
        if (errorMsg.toLowerCase().includes('duplicate') || errorMsg.toLowerCase().includes('unique')) {
          setStatus('success'); // Still show success but with a different message
          setMessage('YOU ARE ALREADY ENROLLED.');
          setEmail('');
        } else {
          setStatus('error');
          setMessage('COMMUNICATION ERROR.');
        }
      }
    } catch (err) {
      setStatus('error');
      setMessage('CONNECTION LOST.');
    }

    // Reset status after a delay
    setTimeout(() => {
      setStatus('idle');
      setMessage('');
    }, 5000);
  };

  return (
    <footer className="bg-kingdom-black border-t border-border-gray pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <SafeIcon name="Shield" className="h-8 w-8 text-royal-gold" />
              <span className="font-display text-2xl tracking-wider text-premium-white uppercase">CARDBOARD KINGS</span>
            </Link>
            <p className="text-muted-gray text-xs mb-6 leading-relaxed uppercase tracking-widest font-mono">
              Premium singles, graded slabs, and the detail-first buying experience serious collectors deserve.
            </p>
            <div className="flex space-x-4">
              <SafeIcon name="Instagram" className="h-5 w-5 text-muted-gray hover:text-royal-gold cursor-pointer transition-colors" />
              <SafeIcon name="Twitter" className="h-5 w-5 text-muted-gray hover:text-royal-gold cursor-pointer transition-colors" />
              <SafeIcon name="Facebook" className="h-5 w-5 text-muted-gray hover:text-royal-gold cursor-pointer transition-colors" />
            </div>
          </div>

          <div>
            <h4 className="font-display tracking-widest text-premium-white mb-6 uppercase text-sm">SHOP</h4>
            <ul className="space-y-3 text-[10px] font-mono text-muted-gray uppercase tracking-[0.2em]">
              <li><Link to="/shop" className="hover:text-royal-gold transition">All Artifacts</Link></li>
              <li><Link to="/shop" className="hover:text-royal-gold transition">New Arrivals</Link></li>
              <li><Link to="/shop" className="hover:text-royal-gold transition">Graded Slabs</Link></li>
              <li><Link to="/shop" className="hover:text-royal-gold transition">Raw Specimens</Link></li>
              <li><Link to="/shop" className="hover:text-royal-gold transition">Sealed Wax</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display tracking-widest text-premium-white mb-6 uppercase text-sm">COMPANY</h4>
            <ul className="space-y-3 text-[10px] font-mono text-muted-gray uppercase tracking-[0.2em]">
              <li><Link to="/about" className="hover:text-royal-gold transition">Our Story</Link></li>
              <li><Link to="/sell" className="hover:text-royal-gold transition">Sell Your Cards</Link></li>
              <li><Link to="/faq" className="hover:text-royal-gold transition">Collector FAQ</Link></li>
              <li><Link to="/shipping" className="hover:text-royal-gold transition">Royal Shipping</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display tracking-widest text-premium-white mb-6 uppercase text-sm">STAY AHEAD</h4>
            <p className="text-[10px] font-mono text-muted-gray mb-4 uppercase tracking-widest leading-relaxed">Get new arrivals and market alerts delivered to your inbox.</p>
            
            {status === 'success' || status === 'error' ? (
              <div className={`py-3 px-4 border ${status === 'success' ? 'border-royal-gold text-royal-gold' : 'border-red-500 text-red-500'} text-[10px] font-mono uppercase tracking-widest text-center`}>
                {message}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS" 
                  required
                  disabled={status === 'loading'}
                  className="bg-card-surface border border-border-gray px-4 py-3 w-full text-premium-white focus:outline-none focus:border-royal-gold text-[10px] font-mono uppercase tracking-widest disabled:opacity-50"
                />
                <button 
                  type="submit"
                  disabled={status === 'loading'}
                  className="bg-royal-gold text-kingdom-black px-6 py-3 font-mono text-xs font-bold tracking-widest hover:bg-premium-white transition-all duration-300 disabled:opacity-50"
                >
                  {status === 'loading' ? '...' : 'JOIN'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="border-t border-border-gray pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-muted-gray uppercase tracking-[0.2em]">
          <p>&copy; {new Date().getFullYear()} Cardboard Kings. Licensed Dealers of History.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/shipping" className="hover:text-premium-white transition-colors">Logistics</Link>
            <Link to="/privacy" className="hover:text-premium-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-premium-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
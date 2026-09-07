import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import SEO from '../components/SEO';
import SafeIcon from '../common/SafeIcon';
import { formatCurrency } from '../utils/formatters';

export default function Confirmation() {
  const { state } = useLocation();

  if (!state?.orderNumber) {
    return <Navigate to="/shop" />;
  }

  return (
    <div className="bg-kingdom-black min-h-screen py-32 px-4 flex items-center justify-center">
      <SEO title="Order Confirmed" />
      
      <div className="max-w-2xl w-full bg-card-bg border border-royal-gold p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <SafeIcon name="Crown" className="w-64 h-64 text-royal-gold" />
        </div>

        <div className="relative z-10">
          <div className="w-20 h-20 bg-royal-gold/10 border border-royal-gold rounded-full flex items-center justify-center mx-auto mb-8">
            <SafeIcon name="Check" className="w-10 h-10 text-royal-gold" />
          </div>

          <h1 className="text-4xl sm:text-5xl font-display text-premium-white mb-4 uppercase tracking-widest">Order Confirmed</h1>
          <p className="text-royal-gold font-mono uppercase tracking-[0.3em] text-sm mb-12">Your artifacts have been secured</p>

          <div className="bg-kingdom-black border border-border-gray p-8 mb-12 text-left space-y-4">
            <div className="flex justify-between border-b border-border-gray pb-4">
              <span className="text-xs font-mono text-muted-gray uppercase">Order Number</span>
              <span className="text-premium-white font-mono">{state.orderNumber}</span>
            </div>
            <div className="flex justify-between border-b border-border-gray pb-4">
              <span className="text-xs font-mono text-muted-gray uppercase">Total Amount</span>
              <span className="text-royal-gold font-mono">{formatCurrency(state.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs font-mono text-muted-gray uppercase">Confirmation Sent To</span>
              <span className="text-premium-white font-mono">{state.email}</span>
            </div>
          </div>

          <p className="text-muted-gray mb-12 max-w-md mx-auto leading-relaxed">
            Our royal heralds are preparing your shipment. You will receive a tracking scroll once the couriers depart from the vault.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/shop" 
              className="px-10 py-4 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-all"
            >
              Continue Collecting
            </Link>
            <Link 
              to="/" 
              className="px-10 py-4 border border-border-gray text-premium-white font-mono uppercase tracking-widest hover:border-white transition-all"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
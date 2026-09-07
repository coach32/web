import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SafeIcon from '../common/SafeIcon';
import { useCart } from '../context/CartContext';
import { authFetch } from '../api';

export default function Header({ user, onCartClick }) {
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const handleSignOut = async () => {
    await authFetch('sign-out', { method: 'POST' });
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_role');
    window.location.href = '#/';
    window.location.reload();
  };

  return (
    <header className="bg-kingdom-black border-b border-border-gray sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-royal-gold rounded-sm flex items-center justify-center">
              <span className="font-display text-kingdom-black text-xl">K</span>
            </div>
            <span className="font-display text-2xl tracking-tighter text-premium-white hidden sm:block">
              CARDBOARD <span className="text-royal-gold">KINGS</span>
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/shop" className="text-sm font-mono uppercase tracking-widest text-muted-gray hover:text-royal-gold transition-colors">Shop</Link>
            <Link to="/shop?sport=Football" className="text-sm font-mono uppercase tracking-widest text-muted-gray hover:text-royal-gold transition-colors">Football</Link>
            <Link to="/shop?sport=Basketball" className="text-sm font-mono uppercase tracking-widest text-muted-gray hover:text-royal-gold transition-colors">Basketball</Link>
            <Link to="/sell" className="text-sm font-mono uppercase tracking-widest text-muted-gray hover:text-royal-gold transition-colors">Sell Your Cards</Link>
            {isAdmin && (
              <Link to="/admin" className="text-sm font-mono uppercase tracking-widest text-royal-gold hover:text-premium-white transition-colors flex items-center gap-2">
                <SafeIcon name="Shield" className="w-3.5 h-3.5" /> Vault Admin
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-6">
            {user ? (
              <div className="flex items-center space-x-4">
                <button 
                  onClick={handleSignOut}
                  className="text-xs font-mono uppercase text-muted-gray hover:text-alert-red"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link to="/login">
                <SafeIcon name="User" className="w-6 h-6 text-muted-gray hover:text-royal-gold transition-colors" />
              </Link>
            )}
            
            <button className="relative group" onClick={onCartClick}>
              <SafeIcon name="ShoppingBag" className="w-6 h-6 text-muted-gray group-hover:text-royal-gold transition-colors" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-royal-gold text-kingdom-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import SafeIcon from '../common/SafeIcon';
import { formatCurrency } from '../utils/formatters';

export default function CartDrawer({ isOpen, onClose }) {
  const { cartItems, removeFromCart, updateQuantity, subtotal } = useCart();
  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-kingdom-black/80 backdrop-blur-sm z-[60] transition-opacity duration-500 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-kingdom-black border-l border-border-gray z-[70] transform transition-transform duration-500 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-border-gray flex justify-between items-center bg-card-bg">
            <div className="flex items-center space-x-3">
              <SafeIcon name="ShoppingBag" className="w-5 h-5 text-royal-gold" />
              <h2 className="text-xl font-display text-premium-white uppercase tracking-wider">Your Royal Bag</h2>
              <span className="text-xs font-mono text-muted-gray">({cartItems.length})</span>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-kingdom-black transition-colors rounded-sm group">
              <SafeIcon name="X" className="w-6 h-6 text-muted-gray group-hover:text-royal-gold" />
            </button>
          </div>

          {/* Items */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <SafeIcon name="Archive" className="w-12 h-12 text-muted-gray/20 mb-4" />
                <p className="text-muted-gray font-mono uppercase tracking-widest text-sm">The bag is empty</p>
                <button 
                  onClick={onClose}
                  className="mt-6 text-royal-gold hover:text-white font-mono text-xs uppercase tracking-widest border-b border-royal-gold"
                >
                  Continue Browsing
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item.id} className="flex space-x-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="w-20 h-24 bg-card-bg border border-border-gray overflow-hidden flex-shrink-0">
                    <img 
                      src={item.image_url} 
                      alt={item.title} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-grow flex flex-col justify-between py-1">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="text-sm font-display text-premium-white line-clamp-2">{item.title}</h3>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-muted-gray hover:text-alert-red transition-colors ml-2"
                        >
                          <SafeIcon name="Trash2" className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[10px] font-mono text-royal-gold uppercase mt-1">{item.grade}</p>
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="flex items-center border border-border-gray bg-kingdom-black">
                        <button 
                          onClick={() => updateQuantity(item.id, -1)}
                          className="px-2 py-1 text-muted-gray hover:text-royal-gold transition-colors"
                        >
                          <SafeIcon name="Minus" className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono text-premium-white min-w-[2rem] text-center">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, 1)}
                          className="px-2 py-1 text-muted-gray hover:text-royal-gold transition-colors"
                        >
                          <SafeIcon name="Plus" className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="font-mono text-premium-white text-sm">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-border-gray bg-card-bg">
              <div className="flex justify-between mb-2">
                <span className="text-muted-gray font-mono text-xs uppercase">Subtotal</span>
                <span className="text-premium-white font-mono">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between mb-6">
                <span className="text-muted-gray font-mono text-xs uppercase">Shipping</span>
                <span className="text-royal-gold font-mono text-xs uppercase">Kingdom Standard (Free)</span>
              </div>
              <div className="flex justify-between mb-8 border-t border-border-gray pt-4">
                <span className="text-premium-white font-display uppercase tracking-widest">Total</span>
                <span className="text-royal-gold font-display text-xl">{formatCurrency(subtotal)}</span>
              </div>
              <button 
                className="w-full py-4 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-all duration-300"
                onClick={handleCheckoutClick}
              >
                Enter Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
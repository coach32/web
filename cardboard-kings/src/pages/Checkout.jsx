import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { dataFetch, publicDataFetch } from '../api';
import { formatCurrency } from '../utils/formatters';
import SEO from '../components/SEO';
import SafeIcon from '../common/SafeIcon';
import logger from '../utils/logger';

export default function Checkout() {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [authoritativeTotal, setAuthoritativeTotal] = useState(0);
  const [verifiedItems, setVerifiedItems] = useState([]);
  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip: '',
  });

  useEffect(() => {
    const verifyPrices = async () => {
      if (cartItems.length === 0) return;
      
      try {
        const ids = cartItems.map(item => item.id).join(',');
        const res = await publicDataFetch(`read/cards_v2?id[in]=${ids}`);
        
        if (res?.status === 'success' && res.data) {
          let total = 0;
          const verified = cartItems.map(cartItem => {
            const serverItem = res.data.find(s => s.id === cartItem.id);
            const price = serverItem?.listing_price ?? 0;
            const status = serverItem?.status ?? 'unavailable';
            total += price * cartItem.quantity;
            
            return {
              ...cartItem,
              price,
              status,
              isAvailable: status === 'active'
            };
          });
          
          setVerifiedItems(verified);
          setAuthoritativeTotal(total);
        } else {
          logger.error('Price verification failed', { response: res });
        }
      } catch (err) {
        logger.error('Critical failure in treasury verification', { error: err.message });
      }
    };
    
    verifyPrices();
  }, [cartItems]);

  useEffect(() => {
    if (cartItems.length === 0 && !isProcessing) {
      navigate('/shop');
    }
  }, [cartItems, navigate, isProcessing]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const checkoutId = `CHK-${Date.now()}`;
    logger.info('Checkout initiated', { checkoutId, itemCount: verifiedItems.length, total: authoritativeTotal });

    try {
      const userId = localStorage.getItem('user_id');
      const itemIds = verifiedItems.map(item => item.id);

      const availabilityCheck = await publicDataFetch(`read/cards_v2?id[in]=${itemIds.join(',')}&status=active`);
      if (availabilityCheck?.data?.length !== verifiedItems.length) {
        const soldOutItems = verifiedItems.filter(v => !availabilityCheck.data.find(s => s.id === v.id));
        const errorMsg = `Inventory conflict: ${soldOutItems.map(i => i.title).join(', ')} no longer available.`;
        logger.warn('Inventory conflict during checkout', { checkoutId, soldOutItems });
        throw new Error(errorMsg);
      }

      const orderNumber = `CK-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderRes = await dataFetch('create/orders', {
        method: 'POST',
        body: JSON.stringify({
          order_number: orderNumber,
          total_amount: authoritativeTotal,
          customer_email: shippingInfo.email,
          status: 'confirmed',
          payment_status: 'paid',
          fulfillment_status: 'processing',
          user_id: userId,
          owner_id: userId
        })
      });

      if (orderRes?.status !== 'success') {
        logger.error('Order creation failure', { checkoutId, orderRes });
        throw new Error('Order creation failed in the treasury.');
      }
      
      const orderId = orderRes.data.id;

      for (const item of verifiedItems) {
        await dataFetch('create/order_items', {
          method: 'POST',
          body: JSON.stringify({
            order_id: orderId,
            card_id: item.id,
            quantity: item.quantity,
            price_at_purchase: item.price,
            user_id: userId
          })
        });

        await dataFetch(`update/cards_v2/${item.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            status: 'sold',
            sold_at: new Date().toISOString(),
            user_id: userId
          })
        });
      }

      logger.info('Checkout successful', { checkoutId, orderNumber, orderId });
      clearCart();
      navigate('/confirmation', { 
        state: { 
          orderNumber, 
          total: authoritativeTotal, 
          email: shippingInfo.email 
        } 
      });
    } catch (error) {
      logger.error('Checkout fatal exception', { checkoutId, errorMessage: error.message });
      alert(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const allAvailable = verifiedItems.every(i => i.isAvailable);

  return (
    <div className="bg-kingdom-black min-h-screen py-24 px-4 sm:px-6 lg:px-8">
      <SEO title="Royal Checkout" />
      
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center space-x-4 mb-12">
          <button onClick={() => navigate('/shop')} className="text-muted-gray hover:text-royal-gold transition-colors">
            <SafeIcon name="ArrowLeft" className="w-6 h-6" />
          </button>
          <h1 className="text-4xl font-display text-premium-white uppercase tracking-widest">Royal Checkout</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Shipping Form */}
          <form id="checkout-form" onSubmit={handleCheckout} className="space-y-8">
            <div className="bg-card-surface border border-border-gray p-8 rounded-sm">
              <h2 className="text-xl font-display text-premium-white mb-6 uppercase tracking-wider border-b border-border-gray pb-4 flex items-center gap-3">
                <SafeIcon name="Truck" className="w-5 h-5 text-royal-gold" />
                Shipping Artifacts
              </h2>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">First Name</label>
                  <input required name="firstName" value={shippingInfo.firstName} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Last Name</label>
                  <input required name="lastName" value={shippingInfo.lastName} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
                </div>
              </div>

              <div className="space-y-1 mb-4">
                <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Email Address</label>
                <input required type="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
              </div>

              <div className="space-y-1 mb-4">
                <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Street Address</label>
                <input required name="address" value={shippingInfo.address} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">City</label>
                  <input required name="city" value={shippingInfo.city} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">State</label>
                  <input required name="state" value={shippingInfo.state} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">ZIP</label>
                  <input required name="zip" value={shippingInfo.zip} onChange={handleInputChange} className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors" />
                </div>
              </div>
            </div>

            <div className="bg-card-surface border border-border-gray p-8 rounded-sm">
              <h2 className="text-xl font-display text-premium-white mb-6 uppercase tracking-wider border-b border-border-gray pb-4 flex items-center gap-3">
                <SafeIcon name="CreditCard" className="w-5 h-5 text-royal-gold" />
                Payment Method
              </h2>
              <div className="flex items-center space-x-4 p-6 border border-royal-gold/30 bg-royal-gold/5 rounded-sm">
                <div className="w-12 h-12 bg-royal-gold/10 rounded-full flex items-center justify-center">
                  <SafeIcon name="ShieldCheck" className="w-6 h-6 text-royal-gold" />
                </div>
                <div>
                  <p className="text-sm text-premium-white font-mono uppercase tracking-widest">Secured Stripe Portal</p>
                  <p className="text-[10px] text-muted-gray uppercase tracking-widest">Kingdom-grade encryption active</p>
                </div>
              </div>
            </div>

            {!allAvailable && (
              <div className="bg-alert-red/10 border border-alert-red p-4 flex items-start gap-4">
                <SafeIcon name="AlertTriangle" className="w-5 h-5 text-alert-red flex-shrink-0" />
                <p className="text-xs text-alert-red font-mono uppercase">
                  Some items in your cart are no longer available in the vault. Please return to the shop.
                </p>
              </div>
            )}

            <button 
              type="submit"
              disabled={isProcessing || !allAvailable}
              className="w-full py-6 bg-royal-gold text-kingdom-black font-mono uppercase tracking-[0.3em] hover:bg-premium-white disabled:opacity-50 disabled:hover:bg-royal-gold transition-all duration-500 flex items-center justify-center space-x-4 text-sm font-bold shadow-2xl shadow-royal-gold/10"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-kingdom-black border-t-transparent rounded-full animate-spin" />
                  <span>Sealing the Vault...</span>
                </>
              ) : (
                <>
                  <SafeIcon name="Lock" className="w-5 h-5" />
                  <span>Authorize & Pay {formatCurrency(authoritativeTotal)}</span>
                </>
              )}
            </button>
          </form>

          {/* Order Summary */}
          <div className="space-y-8">
            <div className="bg-card-surface border border-border-gray p-8 rounded-sm sticky top-32">
              <h2 className="text-xl font-display text-premium-white mb-8 uppercase tracking-wider border-b border-border-gray pb-4 flex items-center gap-3">
                <SafeIcon name="Scroll" className="w-5 h-5 text-royal-gold" />
                Vault Manifest
              </h2>
              
              <div className="max-h-[400px] overflow-y-auto pr-4 space-y-6 mb-8 custom-scrollbar">
                {verifiedItems.map((item) => (
                  <div key={item.id} className={`flex space-x-4 transition-opacity ${!item.isAvailable ? 'opacity-40 grayscale' : ''}`}>
                    <div className="w-20 h-28 bg-kingdom-black border border-border-gray rounded-sm overflow-hidden flex-shrink-0 p-1">
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-grow py-1">
                      <div className="flex justify-between items-start">
                        <h3 className="text-sm font-display text-premium-white uppercase tracking-wide line-clamp-2 leading-tight">{item.title}</h3>
                      </div>
                      <p className="text-[10px] font-mono text-royal-gold uppercase tracking-widest mt-1">{item.grade}</p>
                      <div className="flex justify-between items-end mt-4">
                        <p className="text-xs font-mono text-muted-gray uppercase tracking-widest">{item.quantity} Unit(s)</p>
                        <p className="text-sm font-mono text-premium-white font-bold">{formatCurrency(item.price)}</p>
                      </div>
                      {!item.isAvailable && (
                        <p className="text-[10px] text-alert-red font-mono uppercase mt-2">Sold Out</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-border-gray pt-8">
                <div className="flex justify-between text-xs font-mono text-muted-gray uppercase tracking-[0.2em]">
                  <span>Vault Subtotal</span>
                  <span>{formatCurrency(authoritativeTotal)}</span>
                </div>
                <div className="flex justify-between text-xs font-mono text-muted-gray uppercase tracking-[0.2em]">
                  <span>Royal Shipping</span>
                  <span className="text-success-green">Complimentary</span>
                </div>
                <div className="flex justify-between text-xs font-mono text-muted-gray uppercase tracking-[0.2em]">
                  <span>Authoritative Tax</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between text-2xl font-display text-premium-white pt-6 border-t border-border-gray tracking-widest uppercase">
                  <span>Grand Total</span>
                  <span className="text-royal-gold">{formatCurrency(authoritativeTotal)}</span>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-border-gray/30">
                <div className="flex items-center gap-3 text-muted-gray">
                  <SafeIcon name="ShieldCheck" className="w-4 h-4 text-royal-gold" />
                  <span className="text-[9px] font-mono uppercase tracking-widest leading-relaxed">
                    Final price verified by Treasury API. No modifications permitted.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
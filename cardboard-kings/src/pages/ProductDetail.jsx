import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext';
import { useCart } from '../context/CartContext';
import SafeIcon from '../common/SafeIcon';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ProductDetail() {
  const { id } = useParams();
  const { inventory } = useInventory();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState('details');

  const product = useMemo(() => {
    return (inventory ?? []).find(item => String(item?.id) === String(id));
  }, [inventory, id]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      document.title = `${product.title} | Cardboard Kings`;
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-kingdom-black p-4">
        <div className="w-12 h-12 border-4 border-royal-gold border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-muted-gray font-mono">Searching the royal vaults...</p>
      </div>
    );
  }

  const price = product.listing_price ?? product.price ?? 0;
  const imageUrl = product.image_url || 'https://images.unsplash.com/photo-1620336655055-088d06e76fb0?auto=format&fit=crop&q=80&w=800';

  return (
    <div className="bg-kingdom-black min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumbs */}
        <nav className="flex mb-8 text-xs font-mono uppercase tracking-widest text-muted-gray">
          <Link to="/" className="hover:text-royal-gold transition-colors">Home</Link>
          <span className="mx-3">/</span>
          <Link to="/shop" className="hover:text-royal-gold transition-colors">Shop</Link>
          <span className="mx-3">/</span>
          <span className="text-premium-white">{product.sport}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Image Section */}
          <div className="space-y-6">
            <div className="aspect-[3/4] bg-card-bg border border-border-gray overflow-hidden">
              <img
                src={imageUrl}
                alt={product.title}
                fetchpriority="high"
                width="800"
                height="1067"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 border border-border-gray bg-card-bg text-center">
                <SafeIcon name="ShieldCheck" className="w-6 h-6 text-royal-gold mx-auto mb-2" />
                <span className="block text-[10px] font-mono uppercase text-muted-gray">Verified Authentic</span>
              </div>
              <div className="p-4 border border-border-gray bg-card-bg text-center">
                <SafeIcon name="Truck" className="w-6 h-6 text-royal-gold mx-auto mb-2" />
                <span className="block text-[10px] font-mono uppercase text-muted-gray">Insured Shipping</span>
              </div>
              <div className="p-4 border border-border-gray bg-card-bg text-center">
                <SafeIcon name="Award" className="w-6 h-6 text-royal-gold mx-auto mb-2" />
                <span className="block text-[10px] font-mono uppercase text-muted-gray">Kingdom Quality</span>
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="flex flex-col">
            <div className="mb-8">
              <div className="flex items-center space-x-4 mb-4">
                <span className="px-3 py-1 bg-royal-gold/10 border border-royal-gold/20 text-royal-gold text-xs font-mono uppercase tracking-widest">
                  {product.sport}
                </span>
                <span className="text-muted-gray text-xs font-mono uppercase tracking-widest">
                  Year: {product.year}
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-display text-premium-white mb-4 leading-tight">
                {product.title}
              </h1>
              <p className="text-3xl font-mono text-royal-gold">
                {formatCurrency(price)}
              </p>
            </div>

            <div className="space-y-8 mb-12">
              <div className="p-6 border border-border-gray bg-card-bg">
                <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-muted-gray mb-1">Grading Company</span>
                    <span className="text-premium-white font-mono">{product.grading_company || 'Raw'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-muted-gray mb-1">Grade</span>
                    <span className="text-premium-white font-mono">{product.grade_label || product.grade || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-muted-gray mb-1">Manufacturer</span>
                    <span className="text-premium-white font-mono">{product.manufacturer}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-mono uppercase text-muted-gray mb-1">Set Name</span>
                    <span className="text-premium-white font-mono">{product.set_name}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => addToCart(product)}
                  className="flex-grow py-4 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-all duration-300 flex items-center justify-center space-x-3"
                >
                  <SafeIcon name="ShoppingBag" className="w-5 h-5" />
                  <span>Add to Royal Bag</span>
                </button>
                <button className="px-6 py-4 border border-border-gray hover:border-royal-gold transition-colors">
                  <SafeIcon name="Heart" className="w-6 h-6 text-muted-gray hover:text-royal-gold" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-border-gray mb-6">
              <div className="flex space-x-8">
                {['details', 'shipping', 'authenticity'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 text-xs font-mono uppercase tracking-widest transition-colors relative ${
                      activeTab === tab ? 'text-royal-gold' : 'text-muted-gray hover:text-premium-white'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-royal-gold" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-muted-gray leading-relaxed font-light">
              {activeTab === 'details' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <p>{product.description || 'No description available for this rare artifact.'}</p>
                  <ul className="list-disc pl-5 space-y-2 text-sm">
                    <li>Player: {product.player}</li>
                    <li>Team: {product.team}</li>
                    <li>Parallel: {product.parallel || 'Base'}</li>
                    {product.is_numbered === 1 && <li>Serial Numbered: {product.serial_number_total ? `${product.serial_number_current}/${product.serial_number_total}` : 'Yes'}</li>}
                  </ul>
                </div>
              )}
              {activeTab === 'shipping' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <p>All royal artifacts are handled with extreme care. We use heavy-duty loaders, bubble wrap, and insured shipping carriers.</p>
                  <ul className="list-disc pl-5 space-y-2 text-sm">
                    <li>Same-day processing for orders before 2PM EST</li>
                    <li>Complimentary insurance on orders over $250</li>
                    <li>Ships in a secure, discreet kingdom package</li>
                  </ul>
                </div>
              )}
              {activeTab === 'authenticity' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <p>Trust is the foundation of our kingdom. Every card is inspected by our royal certifiers before listing.</p>
                  <div className="p-4 bg-royal-gold/5 border border-royal-gold/10 rounded-sm">
                    <p className="text-royal-gold text-sm font-mono italic">
                      "We stand behind every artifact. If it's in our kingdom, it's the real deal."
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
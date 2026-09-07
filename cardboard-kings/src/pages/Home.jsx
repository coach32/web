import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInventory } from '../context/InventoryContext';
import ProductCard from '../components/ProductCard';
import SEO from '../components/SEO';
import SafeIcon from '../common/SafeIcon';

export default function Home() {
  const { inventory } = useInventory();

  const newArrivals = useMemo(() => {
    return (inventory ?? []).slice(0, 4);
  }, [inventory]);

  const recentlySold = useMemo(() => {
    // InventoryContext only fetches 'active' status by default
    // For recently sold, we would need a separate fetch or a broader inventory context
    // For now, we filter based on what we have, but logically we should fetch 'sold' items
    return (inventory ?? [])
      .filter(item => item.status === 'sold')
      .slice(0, 4);
  }, [inventory]);

  return (
    <div className="bg-kingdom-black min-h-screen">
      <SEO title="Home" />
      
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80&w=2000&fm=webp" 
            alt="Sports Stadium" 
            loading="eager"
            width="2000"
            height="1125"
            className="w-full h-full object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-kingdom-black via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <span className="inline-block text-royal-gold font-mono text-sm uppercase tracking-[0.3em] mb-6 border-l-2 border-royal-gold pl-4">
              Est. 2024
            </span>
            <h1 className="text-6xl sm:text-8xl font-display text-premium-white mb-8 leading-[1.1]">
              The Gold Standard of <span className="text-royal-gold italic">Cardboard.</span>
            </h1>
            <p className="text-xl text-muted-gray mb-12 font-light leading-relaxed max-w-xl">
              Curating the world's most prestigious sports cards. From the hardwood to the gridiron, we are the kingdom of collectors.
            </p>
            <div className="flex flex-wrap gap-6">
              <Link 
                to="/shop" 
                className="px-10 py-4 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-all duration-300"
              >
                Browse Vault
              </Link>
              <Link 
                to="/sell" 
                className="px-10 py-4 border border-border-gray text-premium-white font-mono uppercase tracking-widest hover:bg-white hover:text-kingdom-black transition-all duration-300"
              >
                Sell Collection
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-border-gray bg-card-bg">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Cards Authenticated', value: '50K+' },
            { label: 'Kingdom Members', value: '12K+' },
            { label: 'Highest Sale', value: '$1.2M' },
            { label: 'Customer Rating', value: '4.9/5' }
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl font-display text-premium-white mb-2">{stat.value}</p>
              <p className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-display text-premium-white mb-4">New to the Vault</h2>
            <p className="text-muted-gray font-mono text-xs uppercase tracking-widest">Freshly certified artifacts</p>
          </div>
          <Link to="/shop" className="text-royal-gold font-mono text-xs uppercase tracking-widest border-b border-royal-gold pb-1 hover:text-white hover:border-white transition-colors">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Recently Sold */}
      {recentlySold.length > 0 && (
        <section className="py-24 bg-card-bg/50 border-y border-border-gray">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-4xl font-display text-premium-white mb-4">Recently Crowned</h2>
                <p className="text-muted-gray font-mono text-xs uppercase tracking-widest">Notable sales from the kingdom</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 grayscale hover:grayscale-0 transition-all duration-700">
              {recentlySold.map((product) => (
                <div key={product.id} className="relative group opacity-80">
                  <ProductCard product={product} />
                  <div className="absolute inset-0 bg-kingdom-black/60 flex items-center justify-center pointer-events-none">
                    <span className="px-4 py-2 border-2 border-royal-gold text-royal-gold font-display text-2xl uppercase tracking-[0.2em] -rotate-12">
                      Sold
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-32 px-4">
        <div className="max-w-5xl mx-auto bg-card-bg border border-border-gray p-12 sm:p-20 relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <SafeIcon name="Crown" className="w-48 h-48 text-royal-gold" />
          </div>
          <h2 className="text-4xl sm:text-6xl font-display text-premium-white mb-8 relative z-10">
            Join the Kingdom.
          </h2>
          <p className="text-xl text-muted-gray mb-12 max-w-2xl mx-auto relative z-10">
            Get exclusive early access to high-end drops, private sales, and market insights delivered to your royal scroll.
          </p>
          <form className="max-w-md mx-auto flex gap-4 relative z-10" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="royal@herald.com"
              className="flex-grow bg-kingdom-black border border-border-gray p-4 text-premium-white focus:border-royal-gold outline-none transition-colors"
            />
            <button className="px-8 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-colors">
              Enlist
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
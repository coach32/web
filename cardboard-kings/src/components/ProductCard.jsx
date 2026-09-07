import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import SafeIcon from '../common/SafeIcon';
import { formatCurrency } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  if (!product) return null;

  // Normalize data access based on cards_v2 schema
  const price = product.listing_price ?? product.price ?? 0;
  const grade = product.grade_label ?? product.grade ?? 'Raw';
  const imageUrl = product.image_url || 'https://images.unsplash.com/photo-1620336655055-088d06e76fb0?auto=format&fit=crop&q=80&w=400';

  return (
    <div className="group bg-card-bg border border-border-gray overflow-hidden transition-all duration-500 hover:border-royal-gold/50">
      <Link to={`/product/${product.id}`} className="block relative aspect-[3/4] overflow-hidden">
        <img
          src={imageUrl}
          alt={product.title || 'Trading Card'}
          loading="lazy"
          width="400"
          height="533"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.is_rookie === 1 && (
            <span className="px-2 py-0.5 bg-royal-gold text-kingdom-black text-[10px] font-mono font-bold uppercase tracking-wider">
              Rookie
            </span>
          )}
          {product.is_auto === 1 && (
            <span className="px-2 py-0.5 bg-premium-white text-kingdom-black text-[10px] font-mono font-bold uppercase tracking-wider">
              Auto
            </span>
          )}
        </div>

        {/* Quick Add Overlay */}
        <div className="absolute inset-0 bg-kingdom-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
            className="px-6 py-2 bg-royal-gold text-kingdom-black font-mono text-xs uppercase tracking-widest hover:bg-white transition-colors"
          >
            Add to Bag
          </button>
        </div>
      </Link>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono text-royal-gold uppercase tracking-widest">
            {product.sport || 'Misc'}
          </span>
          <span className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">
            {grade}
          </span>
        </div>
        
        <Link to={`/product/${product.id}`}>
          <h3 className="text-premium-white font-display text-lg leading-tight mb-2 group-hover:text-royal-gold transition-colors line-clamp-2 min-h-[3rem]">
            {product.title}
          </h3>
        </Link>

        <div className="flex justify-between items-center mt-4">
          <p className="text-xl font-mono text-premium-white">
            {formatCurrency(price)}
          </p>
          <button 
            onClick={() => addToCart(product)}
            className="text-muted-gray hover:text-royal-gold transition-colors"
            aria-label="Quick Add to Bag"
          >
            <SafeIcon name="Plus" className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
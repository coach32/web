import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useInventory } from '../context/InventoryContext';
import SafeIcon from '../common/SafeIcon';

const ITEMS_PER_PAGE = 12;

export default function Shop() {
  const { 
    filteredInventory = [], 
    inventory = [], 
    filters = {}, 
    setFilters, 
    sortBy, 
    setSortBy, 
    searchQuery, 
    setSearchQuery, 
    INITIAL_FILTERS 
  } = useInventory();
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');

  // Sync URL params to filters (e.g., when clicking "Football" in Header)
  useEffect(() => {
    const sportParam = searchParams.get('sport');
    if (sportParam && typeof setFilters === 'function') {
      setFilters(prev => ({
        ...(prev || INITIAL_FILTERS),
        sport: [sportParam]
      }));
      // Clear the param after applying so it doesn't override manual changes
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('sport');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setFilters, setSearchParams, INITIAL_FILTERS]);

  // Debounced search input
  useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof setSearchQuery === 'function') {
        setSearchQuery(localSearch);
      }
    }, 400);
    return () => clearTimeout(handler);
  }, [localSearch, setSearchQuery]);

  const activeFilterCount = useMemo(() => {
    if (!filters) return 0;
    let count = 0;
    if ((filters.sport ?? []).length > 0) count++;
    if ((filters.grading_company ?? []).length > 0) count++;
    if (filters.is_rookie) count++;
    if (filters.is_auto) count++;
    if (filters.is_numbered) count++;
    if (filters.is_relic) count++;
    if (filters.is_short_print) count++;
    return count;
  }, [filters]);

  const handleFilterChange = (category, value) => {
    setVisibleCount(ITEMS_PER_PAGE);
    if (typeof setFilters === 'function') {
      setFilters(prev => {
        const currentPrev = prev || INITIAL_FILTERS;
        const current = currentPrev[category];
        if (Array.isArray(current)) {
          const next = current.includes(value) 
            ? current.filter(v => v !== value) 
            : [...current, value];
          return { ...currentPrev, [category]: next };
        } else {
          return { ...currentPrev, [category]: !currentPrev[category] };
        }
      });
    }
  };

  const clearFilters = () => {
    if (typeof setFilters === 'function') setFilters(INITIAL_FILTERS);
    setLocalSearch('');
    if (typeof setSearchQuery === 'function') setSearchQuery('');
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const safeFilteredInventory = useMemo(() => Array.isArray(filteredInventory) ? filteredInventory : [], [filteredInventory]);
  const safeInventory = useMemo(() => Array.isArray(inventory) ? inventory : [], [inventory]);

  const pagedInventory = useMemo(() => {
    return safeFilteredInventory.slice(0, visibleCount);
  }, [safeFilteredInventory, visibleCount]);

  return (
    <div className="min-h-screen bg-kingdom-black pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex text-[10px] font-mono text-muted-gray uppercase mb-8 tracking-widest">
          <Link to="/" className="hover:text-royal-gold">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-premium-white">Shop All Cards</span>
        </nav>

        {/* Page Header */}
        <div className="mb-8 border-b border-border-gray pb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-6xl text-premium-white tracking-wide mb-2 uppercase">The Kingdom</h1>
              <p className="text-muted-gray text-sm font-mono uppercase tracking-wider">
                Showing {Math.min(visibleCount, safeFilteredInventory.length)} of {safeFilteredInventory.length} Verified Collector Listings
              </p>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <div className="relative flex-grow md:flex-grow-0 min-w-[300px]">
                <input 
                  type="text" 
                  placeholder="Search player, set, or card #..." 
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="w-full bg-card-surface border border-border-gray px-12 py-3 text-sm text-premium-white focus:outline-none focus:border-royal-gold font-mono"
                />
                <SafeIcon name="Search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray" />
                {localSearch && (
                  <button 
                    onClick={() => setLocalSearch('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-gray hover:text-premium-white"
                  >
                    <SafeIcon name="X" className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <button 
                  className="lg:hidden flex items-center gap-2 border border-border-gray bg-card-surface px-6 py-3 text-sm text-premium-white font-mono uppercase hover:border-royal-gold transition-colors"
                  onClick={() => setMobileFilterOpen(true)}
                >
                  <SafeIcon name="Filter" className="w-4 h-4" /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>
                <div className="relative">
                  <select 
                    value={sortBy}
                    onChange={(e) => {
                      if (typeof setSortBy === 'function') setSortBy(e.target.value);
                      setVisibleCount(ITEMS_PER_PAGE);
                    }}
                    className="bg-card-surface border border-border-gray px-6 py-3 text-sm text-premium-white font-mono uppercase focus:outline-none focus:border-royal-gold appearance-none pr-10 cursor-pointer"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="price_low">Price: Low to High</option>
                  </select>
                  <SafeIcon name="ChevronDown" className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilterCount > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              <button 
                onClick={clearFilters}
                className="text-[10px] font-mono text-royal-gold uppercase tracking-widest hover:text-premium-white mr-2"
              >
                Clear All
              </button>
              {(filters.sport ?? []).map(s => (
                <FilterChip key={s} label={s} onRemove={() => handleFilterChange('sport', s)} />
              ))}
              {(filters.grading_company ?? []).map(c => (
                <FilterChip key={c} label={c} onRemove={() => handleFilterChange('grading_company', c)} />
              ))}
              {filters.is_rookie && <FilterChip label="Rookie" onRemove={() => handleFilterChange('is_rookie', true)} />}
              {filters.is_auto && <FilterChip label="Auto" onRemove={() => handleFilterChange('is_auto', true)} />}
              {filters.is_numbered && <FilterChip label="Numbered" onRemove={() => handleFilterChange('is_numbered', true)} />}
              {filters.is_relic && <FilterChip label="Relic" onRemove={() => handleFilterChange('is_relic', true)} />}
              {filters.is_short_print && <FilterChip label="Short Print" onRemove={() => handleFilterChange('is_short_print', true)} />}
            </div>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <FilterSidebar filters={filters} onFilterChange={handleFilterChange} inventory={safeInventory} />
          </div>

          {/* Product Grid */}
          <div className="flex-grow">
            {pagedInventory.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                  {pagedInventory.map((product, idx) => (
                    <ProductCard key={product.id} product={product} isPriority={idx < 3} />
                  ))}
                </div>
                
                {visibleCount < safeFilteredInventory.length && (
                  <div className="mt-16 text-center">
                    <button 
                      onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
                      className="bg-deep-charcoal border border-border-gray text-royal-gold px-12 py-4 font-display text-xl tracking-widest hover:bg-royal-gold hover:text-kingdom-black transition-all uppercase"
                    >
                      Load More Listings
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-32 text-center border border-dashed border-border-gray rounded-sm bg-card-surface/30">
                <SafeIcon name="Search" className="w-12 h-12 text-muted-gray mx-auto mb-4 opacity-20" />
                <h3 className="font-display text-2xl text-premium-white mb-2 uppercase">No cards in the kingdom yet.</h3>
                <p className="text-muted-gray text-sm mb-6 max-w-xs mx-auto uppercase">We couldn't find any listings matching your current search or filters.</p>
                <button 
                  onClick={clearFilters}
                  className="bg-royal-gold text-kingdom-black px-8 py-3 font-display text-lg tracking-wider hover:bg-premium-white transition-colors uppercase"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-kingdom-black/90 backdrop-blur-md" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative w-full max-w-sm bg-card-surface h-full shadow-2xl flex flex-col ml-auto">
            <div className="flex items-center justify-between p-6 border-b border-border-gray bg-deep-charcoal">
              <h2 className="font-display text-2xl text-premium-white tracking-wide uppercase">Filters</h2>
              <button onClick={() => setMobileFilterOpen(false)} className="text-muted-gray hover:text-premium-white">
                <SafeIcon name="X" className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto flex-grow">
              <FilterSidebar filters={filters} onFilterChange={handleFilterChange} inventory={safeInventory} />
            </div>
            <div className="p-6 border-t border-border-gray bg-deep-charcoal">
              <button 
                onClick={() => setMobileFilterOpen(false)}
                className="w-full bg-royal-gold text-kingdom-black py-4 font-display text-xl tracking-wider uppercase"
              >
                SHOW {safeFilteredInventory.length} RESULTS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-2 bg-deep-charcoal border border-border-gray px-3 py-1 text-[10px] font-mono text-premium-white uppercase tracking-wider">
      {label}
      <button onClick={onRemove} className="text-muted-gray hover:text-royal-gold" aria-label="Remove filter">
        <SafeIcon name="X" className="w-3 h-3" />
      </button>
    </span>
  );
}

function FilterSidebar({ filters, onFilterChange, inventory }) {
  const safeInventory = Array.isArray(inventory) ? inventory : [];
  const sports = useMemo(() => [...new Set(safeInventory.map(i => i.sport).filter(Boolean))], [safeInventory]);
  const gradingCompanies = useMemo(() => [...new Set(safeInventory.map(i => i.grading_company).filter(Boolean))], [safeInventory]);

  return (
    <div className="space-y-10">
      <FilterGroup title="Sport">
        <div className="space-y-3">
          {sports.length > 0 ? sports.map(sport => (
            <Checkbox 
              key={sport} 
              label={sport} 
              checked={(filters?.sport ?? []).includes(sport)} 
              onChange={() => onFilterChange('sport', sport)} 
            />
          )) : <div className="text-xs text-muted-gray italic">No sports available</div>}
        </div>
      </FilterGroup>

      <FilterGroup title="Card Attributes">
        <div className="space-y-3">
          <Checkbox label="Rookie Card" checked={filters?.is_rookie} onChange={() => onFilterChange('is_rookie', true)} />
          <Checkbox label="Autographed" checked={filters?.is_auto} onChange={() => onFilterChange('is_auto', true)} />
          <Checkbox label="Serial Numbered" checked={filters?.is_numbered} onChange={() => onFilterChange('is_numbered', true)} />
          <Checkbox label="Relic" checked={filters?.is_relic} onChange={() => onFilterChange('is_relic', true)} />
          <Checkbox label="Short Print" checked={filters?.is_short_print} onChange={() => onFilterChange('is_short_print', true)} />
        </div>
      </FilterGroup>

      <FilterGroup title="Grading Company">
        <div className="space-y-3">
          {gradingCompanies.length > 0 ? gradingCompanies.map(company => (
            <Checkbox 
              key={company} 
              label={company} 
              checked={(filters?.grading_company ?? []).includes(company)} 
              onChange={() => onFilterChange('grading_company', company)} 
            />
          )) : <div className="text-xs text-muted-gray italic">No graded cards available</div>}
        </div>
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div>
      <h3 className="text-xs font-mono uppercase text-premium-white tracking-[0.2em] mb-6 flex items-center gap-2">
        <span className="w-1.5 h-1.5 bg-royal-gold rounded-full" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div 
        className={`w-4 h-4 border flex-shrink-0 flex items-center justify-center transition-all ${
          checked ? 'bg-royal-gold border-royal-gold' : 'bg-transparent border-border-gray group-hover:border-muted-gray'
        }`}
        onClick={(e) => {
          e.preventDefault();
          onChange();
        }}
      >
        {checked && <SafeIcon name="Check" className="w-3 h-3 text-kingdom-black" />}
      </div>
      <span className={`text-sm tracking-wide transition-colors ${checked ? 'text-premium-white' : 'text-muted-gray group-hover:text-premium-white uppercase font-mono text-xs'}`}>
        {label}
      </span>
    </label>
  );
}
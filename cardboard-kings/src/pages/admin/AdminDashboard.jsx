import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useInventory } from '../../context/InventoryContext';
import { dataFetch } from '../../api';
import { formatCurrency } from '../../utils/formatters';
import SafeIcon from '../../common/SafeIcon';
import SEO from '../../components/SEO';
import logger from '../../utils/logger';

export default function AdminDashboard() {
  const { inventory, deleteCard, loading: inventoryLoading } = useInventory();
  const [leads, setLeads] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('inventory');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        // Fetch leads from synchronized leads_v2 table
        const leadRes = await dataFetch('read/leads_v2?sort=created_at&order=desc');
        if (leadRes?.status === 'success') setLeads(leadRes.data ?? []);

        // Fetch orders
        const orderRes = await dataFetch('read/orders?sort=created_at&order=desc');
        if (orderRes?.status === 'success') setOrders(orderRes.data ?? []);
      } catch (err) {
        logger.error('Admin data fetch failure', { error: err.message });
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  const stats = useMemo(() => {
    const totalValue = (inventory ?? []).reduce((sum, item) => sum + (item.listing_price ?? 0), 0);
    const totalCost = (inventory ?? []).reduce((sum, item) => sum + (item.acquisition_cost ?? 0), 0);
    const totalOrders = (orders ?? []).reduce((sum, order) => sum + (order.total_amount ?? 0), 0);
    
    return [
      { label: 'Vault Value', value: formatCurrency(totalValue), icon: 'TrendingUp' },
      { label: 'Total Sales', value: formatCurrency(totalOrders), icon: 'DollarSign' },
      { label: 'Active Leads', value: leads.length, icon: 'Users' },
      { label: 'Inventory Cost', value: formatCurrency(totalCost), icon: 'Briefcase' }
    ];
  }, [inventory, leads, orders]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this record from the vault?')) {
      const res = await deleteCard(id);
      if (res?.status === 'error') {
        alert('Failed to delete: ' + res.error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-kingdom-black">
      <SEO title="Imperial Command" />
      
      {/* Admin Sidebar/Header */}
      <div className="border-b border-border-gray bg-card-surface px-8 py-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display text-premium-white uppercase tracking-widest">Imperial Command</h1>
            <p className="text-[10px] font-mono text-royal-gold uppercase tracking-[0.3em] mt-1">Administrative Access Level 5</p>
          </div>
          <div className="flex gap-4">
            <Link 
              to="/admin/upload" 
              className="bg-royal-gold text-kingdom-black px-6 py-2 font-mono text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center gap-2"
            >
              <SafeIcon name="Plus" className="w-4 h-4" /> Add Asset
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, i) => (
            <div key={i} className="bg-card-surface border border-border-gray p-6 rounded-sm">
              <div className="flex justify-between items-start mb-4">
                <p className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">{stat.label}</p>
                <SafeIcon name={stat.icon} className="w-4 h-4 text-royal-gold" />
              </div>
              <p className="text-2xl font-display text-premium-white tracking-wider">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-8 mb-8 border-b border-border-gray">
          {['inventory', 'leads', 'orders'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 font-mono text-xs uppercase tracking-[0.2em] transition-all relative ${
                activeTab === tab ? 'text-royal-gold' : 'text-muted-gray hover:text-premium-white'
              }`}
            >
              {tab}
              {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-royal-gold" />}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="bg-card-surface border border-border-gray rounded-sm overflow-hidden">
          {activeTab === 'inventory' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border-gray bg-kingdom-black/50">
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Asset</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Sport</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Grade</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Price</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Cost</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Status</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-gray/50">
                  {(inventory ?? []).map((card) => (
                    <tr key={card.id} className="hover:bg-kingdom-black/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={card.image_url} className="w-10 h-14 object-cover bg-kingdom-black p-1 border border-border-gray" />
                          <div>
                            <p className="text-sm text-premium-white font-display uppercase tracking-wider">{card.title}</p>
                            <p className="text-[10px] text-muted-gray font-mono">{card.sku || 'NO-SKU'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs font-mono text-premium-white uppercase">{card.sport}</td>
                      <td className="p-4 text-xs font-mono text-royal-gold">{card.grade || 'RAW'}</td>
                      <td className="p-4 text-xs font-mono text-premium-white">{formatCurrency(card.listing_price)}</td>
                      <td className="p-4 text-xs font-mono text-alert-red">{formatCurrency(card.acquisition_cost)}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-[9px] font-mono uppercase tracking-widest rounded-full ${
                          card.status === 'active' ? 'bg-success-green/10 text-success-green' :
                          card.status === 'sold' ? 'bg-royal-gold/10 text-royal-gold' : 'bg-muted-gray/10 text-muted-gray'
                        }`}>
                          {card.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-3">
                          <button onClick={() => navigate(`/admin/edit/${card.id}`)} className="text-muted-gray hover:text-royal-gold">
                            <SafeIcon name="Edit2" className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(card.id)} className="text-muted-gray hover:text-alert-red">
                            <SafeIcon name="Trash2" className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border-gray bg-kingdom-black/50">
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Seller</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Collection</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Est. Value</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Status</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-gray/50">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-kingdom-black/30 transition-colors">
                      <td className="p-4">
                        <p className="text-sm text-premium-white font-display uppercase tracking-wider">{lead.name}</p>
                        <p className="text-[10px] text-muted-gray font-mono">{lead.email}</p>
                      </td>
                      <td className="p-4 text-xs font-mono text-premium-white uppercase">{lead.collection_type}</td>
                      <td className="p-4 text-xs font-mono text-royal-gold">{formatCurrency(lead.estimated_value)}</td>
                      <td className="p-4 text-xs font-mono text-premium-white uppercase">{lead.status || 'NEW'}</td>
                      <td className="p-4 text-xs font-mono text-muted-gray">
                        {new Date(lead.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border-gray bg-kingdom-black/50">
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Order #</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Customer</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Total</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Status</th>
                    <th className="p-4 font-mono text-[10px] text-muted-gray uppercase tracking-widest">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-gray/50">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-kingdom-black/30 transition-colors">
                      <td className="p-4 text-xs font-mono text-royal-gold">{order.order_number}</td>
                      <td className="p-4 text-xs font-mono text-premium-white">{order.customer_email}</td>
                      <td className="p-4 text-xs font-mono text-premium-white font-bold">{formatCurrency(order.total_amount)}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-success-green/10 text-success-green text-[9px] font-mono uppercase tracking-widest rounded-full">
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-mono text-muted-gray">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
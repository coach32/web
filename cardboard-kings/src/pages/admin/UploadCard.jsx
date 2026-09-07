import React, { useState, useRef, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { useNavigate, useParams } from 'react-router-dom';
import SafeIcon from '../../common/SafeIcon';
import { fileUpload } from '../../api';

export default function UploadCard() {
  const { addCard, updateCard, inventory } = useInventory();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const fileInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    player: '',
    sport: 'Baseball',
    year: new Date().getFullYear(),
    manufacturer: '',
    set_name: '',
    card_number: '',
    parallel: 'Base',
    is_rookie: false,
    is_auto: false,
    is_numbered: false,
    is_relic: false,
    is_short_print: false,
    serial_number_current: '',
    serial_number_total: '',
    is_graded: false,
    grading_company: '',
    grade_label: '',
    grade_numeric: '',
    certification_number: '',
    listing_price: '',
    acquisition_cost: '',
    image_url: '',
    description: '',
    status: 'active', // draft, active, reserved, sold, archived
    visibility: 'public',
    sku: ''
  });

  useEffect(() => {
    if (isEdit && inventory.length > 0) {
      const card = inventory.find(c => String(c.id) === String(id));
      if (card) {
        setFormData({
          ...formData,
          ...card,
          // Ensure numbers are strings for input fields
          year: card.year?.toString() || '',
          listing_price: card.listing_price?.toString() || '',
          acquisition_cost: card.acquisition_cost?.toString() || '',
          grade_numeric: card.grade_numeric?.toString() || '',
          serial_number_current: card.serial_number_current?.toString() || '',
          serial_number_total: card.serial_number_total?.toString() || '',
          // Ensure booleans
          is_rookie: !!card.is_rookie,
          is_auto: !!card.is_auto,
          is_numbered: !!card.is_numbered,
          is_relic: !!card.is_relic,
          is_short_print: !!card.is_short_print,
          is_graded: !!card.is_graded,
        });
      }
    }
  }, [id, isEdit, inventory]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const res = await fileUpload(file);
    if (res.status === 'success' && res.data?.url) {
      setFormData(prev => ({ ...prev, image_url: res.data.url }));
    } else {
      alert('Upload failed: ' + (res.error || 'Unknown error'));
    }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.image_url) {
      alert('Please upload or provide an image URL');
      return;
    }

    setLoading(true);
    
    const payload = {
      ...formData,
      year: parseInt(formData.year) || 0,
      listing_price: parseFloat(formData.listing_price) || 0,
      acquisition_cost: parseFloat(formData.acquisition_cost || 0),
      grade_numeric: parseFloat(formData.grade_numeric || 0),
      serial_number_current: formData.serial_number_current ? parseInt(formData.serial_number_current) : null,
      serial_number_total: formData.serial_number_total ? parseInt(formData.serial_number_total) : null,
      title: `${formData.year} ${formData.manufacturer} ${formData.player} ${formData.set_name} ${formData.parallel}`,
      updated_at: new Date().toISOString()
    };

    // Remove system fields before sending
    delete payload.id;
    delete payload.created_at;
    delete payload.user_id;
    delete payload.owner_id;

    const result = isEdit 
      ? await updateCard(id, payload)
      : await addCard(payload);

    if (result.success) {
      navigate('/admin');
    } else {
      alert('Error: ' + result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-kingdom-black py-12">
      <div className="max-w-4xl mx-auto px-4">
        <header className="mb-12">
          <button onClick={() => navigate('/admin')} className="text-muted-gray hover:text-royal-gold flex items-center gap-2 font-mono text-xs uppercase tracking-widest mb-6">
            <SafeIcon name="ArrowLeft" className="w-4 h-4" /> Back to Vault
          </button>
          <h1 className="font-display text-5xl text-premium-white uppercase tracking-wider">
            {isEdit ? 'Modify Record' : 'Inventory Entry'}
          </h1>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Identity Section */}
          <section className="bg-card-surface border border-border-gray p-8 rounded-sm">
            <h2 className="text-royal-gold font-mono text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-royal-gold rounded-full" /> Card Identity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Player / Subject" name="player" value={formData.player} onChange={handleChange} required />
              <div className="space-y-2">
                <label className="text-[10px] text-muted-gray font-mono uppercase tracking-widest">Sport</label>
                <select name="sport" value={formData.sport} onChange={handleChange} className="w-full bg-deep-charcoal border border-border-gray p-3 text-premium-white font-mono text-sm focus:border-royal-gold outline-none">
                  <option>Baseball</option><option>Basketball</option><option>Football</option><option>Hockey</option><option>Soccer</option><option>Pokemon</option><option>Other</option>
                </select>
              </div>
              <Input label="Year" name="year" type="number" value={formData.year} onChange={handleChange} required />
              <Input label="Manufacturer" name="manufacturer" value={formData.manufacturer} onChange={handleChange} required placeholder="e.g. Topps, Panini" />
              <Input label="Set Name" name="set_name" value={formData.set_name} onChange={handleChange} required placeholder="e.g. Chrome, Prizm" />
              <Input label="Card #" name="card_number" value={formData.card_number} onChange={handleChange} />
              <Input label="Parallel / Variant" name="parallel" value={formData.parallel} onChange={handleChange} placeholder="e.g. Gold Refractor" />
              <Input label="SKU" name="sku" value={formData.sku} onChange={handleChange} placeholder="CK-2024-001" />
            </div>
          </section>

          {/* Attributes Section */}
          <section className="bg-card-surface border border-border-gray p-8 rounded-sm">
            <h2 className="text-royal-gold font-mono text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-royal-gold rounded-full" /> Attributes
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <Checkbox label="Rookie" name="is_rookie" checked={formData.is_rookie} onChange={handleChange} />
              <Checkbox label="Auto" name="is_auto" checked={formData.is_auto} onChange={handleChange} />
              <Checkbox label="Relic" name="is_relic" checked={formData.is_relic} onChange={handleChange} />
              <Checkbox label="Short Print" name="is_short_print" checked={formData.is_short_print} onChange={handleChange} />
            </div>
            {formData.is_numbered && (
              <div className="grid grid-cols-2 gap-6 mt-6">
                <Input label="Serial #" name="serial_number_current" value={formData.serial_number_current} onChange={handleChange} />
                <Input label="Total Print Run" name="serial_number_total" value={formData.serial_number_total} onChange={handleChange} />
              </div>
            )}
            <div className="mt-4">
              <Checkbox label="Serial Numbered" name="is_numbered" checked={formData.is_numbered} onChange={handleChange} />
            </div>
          </section>

          {/* Grading Section */}
          <section className="bg-card-surface border border-border-gray p-8 rounded-sm">
            <h2 className="text-royal-gold font-mono text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-royal-gold rounded-full" /> Grading & Condition
            </h2>
            <div className="mb-6">
              <Checkbox label="Is Graded" name="is_graded" checked={formData.is_graded} onChange={handleChange} />
            </div>
            {formData.is_graded && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Grading Company" name="grading_company" value={formData.grading_company} onChange={handleChange} placeholder="PSA, BGS, SGC" />
                <Input label="Grade Label" name="grade_label" value={formData.grade_label} onChange={handleChange} placeholder="Gem Mint 10" />
                <Input label="Numeric Grade" name="grade_numeric" type="number" step="0.1" value={formData.grade_numeric} onChange={handleChange} />
                <Input label="Cert #" name="certification_number" value={formData.certification_number} onChange={handleChange} />
              </div>
            )}
          </section>

          {/* Pricing Section */}
          <section className="bg-card-surface border border-border-gray p-8 rounded-sm">
            <h2 className="text-royal-gold font-mono text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-royal-gold rounded-full" /> Financials & Status
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Listing Price ($)" name="listing_price" type="number" step="0.01" value={formData.listing_price} onChange={handleChange} required />
              <Input label="Acquisition Cost ($)" name="acquisition_cost" type="number" step="0.01" value={formData.acquisition_cost} onChange={handleChange} />
              <div className="space-y-2">
                <label className="text-[10px] text-muted-gray font-mono uppercase tracking-widest">Listing Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-deep-charcoal border border-border-gray p-3 text-premium-white font-mono text-sm focus:border-royal-gold outline-none">
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Sold</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] text-muted-gray font-mono uppercase tracking-widest">Visibility</label>
                <select name="visibility" value={formData.visibility} onChange={handleChange} className="w-full bg-deep-charcoal border border-border-gray p-3 text-premium-white font-mono text-sm focus:border-royal-gold outline-none">
                  <option value="public">Public Storefront</option>
                  <option value="private">Private Vault Only</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
          </section>

          {/* Media Section */}
          <section className="bg-card-surface border border-border-gray p-8 rounded-sm">
            <h2 className="text-royal-gold font-mono text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-royal-gold rounded-full" /> Media & Description
            </h2>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-gray font-mono uppercase tracking-widest">Image Upload</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-border-gray hover:border-royal-gold cursor-pointer transition-all aspect-[3/4] flex flex-col items-center justify-center gap-3 bg-deep-charcoal group"
                    >
                      {uploading ? (
                        <div className="animate-spin text-royal-gold">
                          <SafeIcon name="Loader" className="w-8 h-8" />
                        </div>
                      ) : formData.image_url ? (
                        <img src={formData.image_url} alt="Preview" className="w-full h-full object-contain p-2" />
                      ) : (
                        <>
                          <SafeIcon name="Upload" className="w-8 h-8 text-muted-gray group-hover:text-royal-gold transition-colors" />
                          <span className="text-[10px] font-mono text-muted-gray uppercase tracking-widest">Click to Upload</span>
                        </>
                      )}
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </div>
                </div>
                <div className="space-y-6">
                  <Input 
                    label="Or Primary Image URL" 
                    name="image_url" 
                    value={formData.image_url} 
                    onChange={handleChange} 
                    placeholder="https://example.com/image.jpg"
                  />
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-gray font-mono uppercase tracking-widest">Public Description</label>
                    <textarea name="description" value={formData.description} onChange={handleChange} rows="6" className="w-full bg-deep-charcoal border border-border-gray p-4 text-premium-white font-mono text-sm focus:border-royal-gold outline-none resize-none"></textarea>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <button 
            type="submit" 
            disabled={loading || uploading}
            className="w-full bg-royal-gold text-kingdom-black font-display text-2xl tracking-[0.2em] py-6 hover:bg-premium-white transition-all disabled:opacity-50"
          >
            {loading ? 'SECURING RECORD...' : uploading ? 'UPLOADING ASSETS...' : isEdit ? 'UPDATE VAULT RECORD' : 'AUTHENTICATE & LIST CARD'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] text-muted-gray font-mono uppercase tracking-widest">{label}</label>
      <input 
        className="w-full bg-deep-charcoal border border-border-gray p-3 text-premium-white font-mono text-sm focus:border-royal-gold outline-none transition-colors"
        {...props}
      />
    </div>
  );
}

function Checkbox({ label, ...props }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div className={`w-5 h-5 border flex items-center justify-center transition-all ${props.checked ? 'bg-royal-gold border-royal-gold' : 'border-border-gray group-hover:border-muted-gray'}`}>
        {props.checked && <SafeIcon name="Check" className="w-3.5 h-3.5 text-kingdom-black" />}
      </div>
      <input type="checkbox" className="hidden" {...props} />
      <span className={`text-xs font-mono uppercase tracking-widest transition-colors ${props.checked ? 'text-premium-white' : 'text-muted-gray group-hover:text-premium-white'}`}>
        {label}
      </span>
    </label>
  );
}
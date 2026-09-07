import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SEO from '../components/SEO';
import SafeIcon from '../common/SafeIcon';
import { publicDataFetch } from '../api';

const steps = [
  { id: 'info', title: 'Basic Info' },
  { id: 'collection', title: 'Collection Details' },
  { id: 'review', title: 'Final Review' }
];

export default function SellCards() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    collection_type: 'Mixed Sports',
    estimated_card_count: '',
    estimated_value: '',
    description: '',
    key_players: '',
    status: 'new'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Use publicDataFetch for anonymous lead submission
      // Table leads_v2 has been set to public_write policy
      const res = await publicDataFetch('create/leads_v2', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          source: 'Website Wizard',
          priority: 'medium',
          // We don't send user_id for anonymous submissions
          // or we send it if available for logged-in users
          user_id: localStorage.getItem('user_id') || null
        })
      });
      
      if (res?.status === 'success') {
        setIsSuccess(true);
      } else {
        alert('The royal heralds encountered an error: ' + (res?.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Submission failed', error);
      alert('A network error occurred. Please try again or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  return (
    <div className="bg-kingdom-black min-h-screen py-20 px-4">
      <SEO 
        title="Sell Your Collection" 
        description="Turn your cardboard into gold. Submit your sports card collection for a royal buyout offer."
      />

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-6xl font-display text-premium-white mb-4">Sell to the Kings</h1>
          <p className="text-muted-gray font-mono uppercase tracking-widest text-sm">Convert your collection into immediate liquidity</p>
        </div>

        {isSuccess ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-12 border border-royal-gold bg-card-bg text-center"
          >
            <SafeIcon name="CheckCircle" className="w-16 h-16 text-royal-gold mx-auto mb-6" />
            <h2 className="text-3xl font-display text-premium-white mb-4">Submission Received</h2>
            <p className="text-muted-gray mb-8">Our royal appraisers will review your collection and contact you within 24-48 hours with a competitive offer.</p>
            <button 
              onClick={() => window.location.href = '#/'}
              className="px-8 py-3 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-white transition-colors"
            >
              Return Home
            </button>
          </motion.div>
        ) : (
          <div className="border border-border-gray bg-card-bg overflow-hidden">
            {/* Progress Bar */}
            <div className="flex border-b border-border-gray">
              {steps.map((step, idx) => (
                <div 
                  key={step.id}
                  className={`flex-1 py-4 text-center text-[10px] font-mono uppercase tracking-widest transition-colors ${
                    idx === currentStep ? 'bg-royal-gold text-kingdom-black' : 'text-muted-gray'
                  }`}
                >
                  {step.title}
                </div>
              ))}
            </div>

            <div className="p-8 sm:p-12">
              <AnimatePresence mode="wait">
                {currentStep === 0 && (
                  <motion.div 
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-mono text-muted-gray uppercase">Full Name</label>
                        <input 
                          type="text" 
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors"
                          placeholder="Lord/Lady Name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-mono text-muted-gray uppercase">Email Address</label>
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors"
                          placeholder="royal@herald.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-muted-gray uppercase">Phone Number</label>
                      <input 
                        type="tel" 
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </motion.div>
                )}

                {currentStep === 1 && (
                  <motion.div 
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-mono text-muted-gray uppercase">Primary Sport</label>
                        <select 
                          name="collection_type"
                          value={formData.collection_type}
                          onChange={handleInputChange}
                          className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors appearance-none"
                        >
                          <option>Basketball</option>
                          <option>Football</option>
                          <option>Baseball</option>
                          <option>Soccer</option>
                          <option>Pokemon/TCG</option>
                          <option>Mixed Sports</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-mono text-muted-gray uppercase">Estimated Card Count</label>
                        <input 
                          type="number" 
                          name="estimated_card_count"
                          value={formData.estimated_card_count}
                          onChange={handleInputChange}
                          className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors"
                          placeholder="e.g. 50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-muted-gray uppercase">Key Players / Highlights</label>
                      <input 
                        type="text" 
                        name="key_players"
                        value={formData.key_players}
                        onChange={handleInputChange}
                        className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors"
                        placeholder="LeBron, Jordan, Mahomes..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-muted-gray uppercase">General Description</label>
                      <textarea 
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full bg-kingdom-black border border-border-gray p-3 text-premium-white focus:border-royal-gold outline-none transition-colors"
                        placeholder="Tell us about the condition, grading, and history..."
                      />
                    </div>
                  </motion.div>
                )}

                {currentStep === 2 && (
                  <motion.div 
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <div className="p-6 border border-border-gray bg-kingdom-black/30 space-y-4">
                      <div className="flex justify-between border-b border-border-gray pb-2">
                        <span className="text-xs font-mono text-muted-gray">Sellers Name</span>
                        <span className="text-sm text-premium-white">{formData.name}</span>
                      </div>
                      <div className="flex justify-between border-b border-border-gray pb-2">
                        <span className="text-xs font-mono text-muted-gray">Collection</span>
                        <span className="text-sm text-premium-white">{formData.collection_type} ({formData.estimated_card_count} cards)</span>
                      </div>
                      <div className="flex justify-between border-b border-border-gray pb-2">
                        <span className="text-xs font-mono text-muted-gray">Key Highlights</span>
                        <span className="text-sm text-premium-white">{formData.key_players}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-gray italic text-center">
                      By submitting, you agree to our royal terms of service and confirm the accuracy of this data.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-12 flex justify-between">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className={`px-8 py-3 border border-border-gray text-muted-gray font-mono text-xs uppercase tracking-widest hover:border-white hover:text-white transition-colors ${
                    currentStep === 0 ? 'opacity-0 pointer-events-none' : ''
                  }`}
                >
                  Back
                </button>
                <button
                  onClick={currentStep === steps.length - 1 ? handleSubmit : nextStep}
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-royal-gold text-kingdom-black font-mono text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-kingdom-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>{currentStep === steps.length - 1 ? 'Submit to Kingdom' : 'Next Step'}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
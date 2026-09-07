import React from 'react';
import SEO from '../components/SEO';

const PageWrapper = ({ title, children }) => (
  <div className="bg-kingdom-black min-h-screen py-24 px-4 sm:px-6 lg:px-8">
    <SEO title={title} />
    <div className="max-w-4xl mx-auto">
      <h1 className="text-5xl font-display text-premium-white mb-12 border-b border-border-gray pb-8">{title}</h1>
      <div className="prose prose-invert prose-royal max-w-none text-muted-gray leading-relaxed space-y-8">
        {children}
      </div>
    </div>
  </div>
);

export const About = () => (
  <PageWrapper title="Our Heritage">
    <div className="space-y-8">
      <p className="text-xl text-premium-white italic font-light">"Cardboard Kings was born from a singular vision: to treat trading cards with the reverence they deserve as modern artifacts."</p>
      <p>Founded in 2024 by a cabal of lifelong collectors, the Kingdom has quickly become the premier destination for high-end sports cards and rare collectibles. We don't just sell cards; we preserve history.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 my-16">
        <div>
          <h3 className="text-royal-gold font-display text-2xl mb-4 uppercase tracking-wider">Integrity First</h3>
          <p>Every artifact in our vault undergoes a rigorous 12-point inspection. We stake our royal reputation on every transaction.</p>
        </div>
        <div>
          <h3 className="text-royal-gold font-display text-2xl mb-4 uppercase tracking-wider">Collector Focused</h3>
          <p>Built by collectors, for collectors. We understand the thrill of the chase and the pride of ownership.</p>
        </div>
      </div>
    </div>
  </PageWrapper>
);

export const FAQ = () => (
  <PageWrapper title="Royal Inquiries">
    <div className="space-y-12">
      {[
        { q: "How do you verify authenticity?", a: "Every card is cross-referenced with manufacturer databases and inspected by our royal certifiers using high-resolution digital microscopy." },
        { q: "What is your shipping policy?", a: "We ship all orders via insured, expedited royal couriers. Domestic orders over $500 receive complimentary overnight delivery." },
        { q: "Do you accept trades?", a: "We primarily facilitate direct sales, but our royal appraisers are always open to hearing about significant trade offers for vault-level items." },
        { q: "What is your return policy?", a: "Due to the volatile nature of the collectibles market, all sales are final. However, we offer a 100% Authenticity Guarantee." }
      ].map((item, i) => (
        <div key={i} className="border-b border-border-gray pb-8">
          <h3 className="text-premium-white font-display text-xl mb-4 uppercase tracking-wide">{item.q}</h3>
          <p className="text-muted-gray leading-relaxed">{item.a}</p>
        </div>
      ))}
    </div>
  </PageWrapper>
);

export const Shipping = () => (
  <PageWrapper title="Royal Logistics">
    <div className="space-y-6">
      <p>We understand that shipping high-value assets requires more than just a box and a label.</p>
      <ul className="list-disc pl-6 space-y-4">
        <li><strong>Kingdom Packaging:</strong> All cards are shipped in a penny sleeve, top-loader, and a waterproof team bag, then secured between rigid cardboard before being boxed.</li>
        <li><strong>Insurance:</strong> 100% of the sale price is insured during transit.</li>
        <li><strong>Tracking:</strong> Real-time GPS tracking is provided for all vault-level shipments.</li>
      </ul>
    </div>
  </PageWrapper>
);

export const PrivacyPolicy = () => (
  <PageWrapper title="Privacy Artifacts">
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">1. Data Collection</h2>
        <p>Cardboard Kings collects personal data necessary for secure commerce, including account credentials, contact information, shipping addresses, and payment details processed via secure third-party gateways (Stripe).</p>
      </section>
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">2. Usage of Information</h2>
        <p>Your data is used to verify authenticity, facilitate high-stakes transactions, and provide market insights relevant to your collection interests. We do not sell your personal artifacts (data) to third-party brokers.</p>
      </section>
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">3. Security Protocols</h2>
        <p>We employ industry-standard encryption and security measures to protect your digital identity. Access to sensitive vault data is restricted to authorized royal personnel only.</p>
      </section>
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">4. Behavioral Analytics</h2>
        <p>We use behavioral tracking to optimize the Kingdom's digital experience and protect against fraudulent checkout attempts.</p>
      </section>
    </div>
  </PageWrapper>
);

export const TermsOfService = () => (
  <PageWrapper title="Terms of the Realm">
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">1. Acceptance of Terms</h2>
        <p>By entering the Cardboard Kings digital domain, you agree to abide by the laws of the realm as outlined in these Terms of Service.</p>
      </section>
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">2. Commerce Obligations</h2>
        <p>All purchases are final. Buyers are responsible for providing accurate shipping information. Cardboard Kings reserves the right to cancel any transaction suspected of market manipulation or fraud.</p>
      </section>
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">3. Seller Agreement</h2>
        <p>Users submitting cards for sale represent that they have full legal title to the physical artifacts. Misrepresentation of condition or authenticity will result in permanent exile from the Kingdom.</p>
      </section>
      <section>
        <h2 className="text-2xl font-display text-premium-white mb-4 uppercase tracking-wider">4. Limitation of Liability</h2>
        <p>Cardboard Kings is not liable for market fluctuations in the value of collectibles post-transaction.</p>
      </section>
    </div>
  </PageWrapper>
);
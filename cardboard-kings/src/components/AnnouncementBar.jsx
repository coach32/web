import React, { useState, useEffect } from 'react';

const messages = [
  "FREE INSURED SHIPPING ON QUALIFYING ORDERS",
  "COLLECTOR-GRADE PACKAGING ON EVERY SHIPMENT",
  "AUTHENTIC LISTINGS. CLEAR CONDITION DETAILS."
];

export default function AnnouncementBar() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-royal-gold text-kingdom-black py-2 px-4 text-center">
      <p className="font-display tracking-widest text-sm md:text-base animate-pulse">
        {messages[currentIndex]}
      </p>
    </div>
  );
}
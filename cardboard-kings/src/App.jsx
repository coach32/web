import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { authFetch, dataFetch } from './api';

// Context Providers
import { InventoryProvider } from './context/InventoryContext';
import { CartProvider } from './context/CartContext';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import AnnouncementBar from './components/AnnouncementBar';
import ErrorBoundary from './components/ErrorBoundary';
import CartDrawer from './components/CartDrawer';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import SellCards from './pages/SellCards';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import { PrivacyPolicy, TermsOfService } from './pages/StaticPages';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UploadCard from './pages/admin/UploadCard';

// Auth Guards
const ProtectedRoute = ({ children }) => {
  const userId = localStorage.getItem('user_id');
  const location = useLocation();
  
  if (!userId) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

const AdminRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(null);
  const userId = localStorage.getItem('user_id');
  const location = useLocation();

  useEffect(() => {
    async function checkAdmin() {
      if (!userId) {
        setIsAdmin(false);
        return;
      }
      
      // Verify admin status from the authoritative admin_users table
      // We use dataFetch because it requires a valid session cookie
      const res = await dataFetch(`read/admin_users?user_id=${userId}`);
      if (res?.status === 'success' && (res.data ?? []).length > 0) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    }
    checkAdmin();
  }, [userId]);

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-kingdom-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-royal-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Listen for unauthorized events to clear session
    const handleUnauthorized = () => {
      localStorage.removeItem('user_id');
      window.location.href = '/login';
    };
    window.addEventListener('ncb-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ncb-unauthorized', handleUnauthorized);
  }, []);

  // Global session check on mount
  useEffect(() => {
    async function syncSession() {
      const res = await authFetch('get-session');
      if (res?.status === 'success' && res.data?.user) {
        localStorage.setItem('user_id', res.data.user.id);
      } else {
        // If we have a local user_id but no server session, clear it
        if (localStorage.getItem('user_id')) {
          localStorage.removeItem('user_id');
        }
      }
    }
    syncSession();
  }, []);

  return (
    <div className="flex flex-col min-h-screen font-sans selection:bg-royal-gold selection:text-kingdom-black">
      <AnnouncementBar />
      <Header onOpenCart={() => setIsCartOpen(true)} />
      
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/sell" element={<SellCards />} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/upload" element={<AdminRoute><UploadCard /></AdminRoute>} />
          <Route path="/admin/edit/:id" element={<AdminRoute><UploadCard /></AdminRoute>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <InventoryProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </InventoryProvider>
      </Router>
    </ErrorBoundary>
  );
}
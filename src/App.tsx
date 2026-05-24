import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import React, { Suspense, useState } from 'react';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import { PricingProvider } from './context/PricingContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GlobalLocationPopup } from './components/GlobalLocationPopup';
import { Loader2 } from 'lucide-react';
import './App.css';

import Home from './pages/Home';

// Lazy load feature and admin routes
const SpecialDesigns = React.lazy(() => import('./pages/SpecialDesigns'));
const AdminLogin = React.lazy(() => import('./pages/admin/Login'));
const AdminDashboard = React.lazy(() => import('./pages/admin/Dashboard'));
const ThemeCakes = React.lazy(() => import('./pages/ThemeCakes'));
const RegularCakes = React.lazy(() => import('./pages/RegularCakes'));
const RegularDesigns = React.lazy(() => import('./pages/RegularDesigns'));
const CakeDetail = React.lazy(() => import('./pages/CakeDetail'));
const CartPage = React.lazy(() => import('./pages/CartPage'));
const CheckoutPage = React.lazy(() => import('./pages/CheckoutPage'));

export interface CakeImage {
  id: string;
  src: string;
  title: string;
  category: string;
  subcategory?: string;
}

// Non-intrusive banner for Instagram
const InstagramBanner = () => {
  return (
    <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 text-center text-sm text-yellow-800 z-50 relative sticky top-0">
      <div className="flex items-center justify-center gap-2">
        <span>⚠️ For the best experience and faster loading, tap the</span>
        <span className="font-bold text-lg leading-none">⋮</span>
        <span>and select <strong>"Open in Browser"</strong>.</span>
      </div>
    </div>
  );
};

function App() {
  const [isInstagramIOS] = useState(() => {
    // Detect Instagram In-App Browser
    const ua = navigator.userAgent || navigator.vendor || (window as { opera?: string }).opera;
    return !!(ua && typeof ua === 'string' && ua.indexOf('Instagram') > -1);
  });

  return (
    <AuthProvider>
      <CartProvider>
        <PricingProvider>
        <GlobalLocationPopup />
        {isInstagramIOS && <InstagramBanner />}
        <Router>
        <Suspense fallback={
          <div className="min-h-screen flex items-center justify-center bg-white">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF4081]" />
          </div>
        }>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cake/:id" element={<CakeDetail />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/special-designs" element={<SpecialDesigns />} />
            <Route path="/themes" element={<ThemeCakes />} />
            <Route path="/regular" element={<RegularCakes />} />
            <Route path="/regular/:groupId" element={<RegularDesigns />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={
              <ProtectedRoute>
                <ProductProvider>
                  <AdminDashboard />
                </ProductProvider>
              </ProtectedRoute>
            } />
          </Routes>
        </Suspense>
      </Router>
      </PricingProvider>
    </CartProvider>
    </AuthProvider>
  );
}

export default App;

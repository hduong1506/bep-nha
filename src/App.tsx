import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { StoreProvider } from '@/context/StoreContext';
import { CartProvider } from '@/context/CartContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { PwaStatusBar } from '@/components/pwa/PwaStatusBar';
import { ChristmasDecor } from '@/components/seasonal/ChristmasDecor';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HomePage } from '@/pages/HomePage';
import { MenuPage } from '@/pages/MenuPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderTrackingPage } from '@/pages/OrderTrackingPage';
import { DownloadCenterPage } from '@/pages/DownloadCenterPage';
import { AuthPage } from '@/pages/AuthPage';
import { AccountPage } from '@/pages/AccountPage';
import { initNativeBridge } from '@/lib/native';

// Lazy-load Admin Portal for smaller customer bundle size
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('@/pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminOrdersPage = lazy(() =>
  import('@/pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminProductsPage = lazy(() =>
  import('@/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const PublicLayout: React.FC = () => {
  const [snowEnabled, setSnowEnabled] = useState(true);

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#FFF8EF] pb-16 text-[#38251D] md:pb-0">
      <ChristmasDecor snowEnabled={snowEnabled} />
      <Navbar snowEnabled={snowEnabled} onToggleSnow={() => setSnowEnabled((v) => !v)} />
      <main className="relative z-20 flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <PwaStatusBar />
    </div>
  );
};

const NativeBridgeMount: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    void initNativeBridge((path) => navigate(path));
  }, [navigate]);
  return null;
};

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <StoreProvider>
            <CartProvider>
              <BrowserRouter>
              <NativeBridgeMount />
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-[#FFF8EF] text-sm text-[#6E5549]">
                    Đang tải BẾP NHÀ...
                  </div>
                }
              >
                <Routes>
                  {/* Customer Storefront */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path="/menu/:slug" element={<ProductDetailPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/order-tracking" element={<OrderTrackingPage />} />
                    <Route path="/download" element={<DownloadCenterPage />} />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/login" element={<AuthPage />} />
                    <Route path="/account" element={<AccountPage />} />
                  </Route>

                  {/* Admin Portal */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="orders" element={<AdminOrdersPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<PublicLayout />}>
                    <Route path="*" element={<HomePage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
            </CartProvider>
          </StoreProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;

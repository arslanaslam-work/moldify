import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Spinner } from '../components/ui';
import MainLayout from '../components/layout/MainLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import GuestRoute from './GuestRoute';
import ScrollToTop from './ScrollToTop';
import Landing from '../pages/landing/Landing';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import PublicStore from '../pages/storefront/PublicStore';
import StoreHome from '../pages/storefront/StoreHome';
import ProductPage from '../pages/storefront/ProductPage';
import CartPage from '../pages/storefront/CartPage';
import NotFound from '../pages/NotFound';

// Owner pages and later checkout steps are split into separate files
const Onboarding = lazy(() => import('../pages/onboarding/Onboarding'));
const Dashboard = lazy(() => import('../pages/dashboard/Dashboard'));
const Settings = lazy(() => import('../pages/dashboard/Settings'));
const AiDesigner = lazy(() => import('../pages/dashboard/AiDesigner'));
const Customize = lazy(() => import('../pages/dashboard/Customize'));
const CheckoutPage = lazy(() => import('../pages/storefront/CheckoutPage'));
const OrderPage = lazy(() => import('../pages/storefront/OrderPage'));
const CustomOrderPage = lazy(() => import('../pages/storefront/CustomOrderPage'));
const Products = lazy(() => import('../pages/dashboard/Products'));
const Orders = lazy(() => import('../pages/dashboard/Orders'));
const TemplateGallery = lazy(() => import('../pages/dev/TemplateGallery'));

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      {/* Owner-only pages load on demand, so shoppers download only what a store needs */}
      <Suspense fallback={<Spinner fullScreen />}>
      <Routes>
        {/* Public marketing site */}
        <Route path="/" element={<Landing />} />

        {/* Only for logged-out visitors */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Logged in, no store yet */}
        <Route element={<ProtectedRoute requireStore={false} />}>
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>

        {/* Logged in with a store */}
        <Route element={<ProtectedRoute requireStore />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="ai" element={<AiDesigner />} />
            <Route path="design" element={<Customize />} />
            <Route path="settings" element={<Settings />} />
            <Route path="products" element={<Products />} />
            <Route path="orders" element={<Orders />} />
          </Route>
        </Route>

        {/* Public business websites — no account needed */}
        <Route path="/store/:slug" element={<PublicStore />}>
          <Route index element={<StoreHome />} />
          <Route path="p/:productSlug" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order/:orderNumber" element={<OrderPage />} />
          <Route path="custom-order" element={<CustomOrderPage />} />
          <Route path="*" element={<StoreHome />} />
        </Route>

        {/* Development only: visual check of every page template */}
        {import.meta.env.DEV && <Route path="/__templates" element={<TemplateGallery />} />}

        <Route element={<MainLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}

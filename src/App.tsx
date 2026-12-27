/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import {
  AuthModal,
  CartDrawer,
  CheckoutModal,
  ConfirmDialog,
  ToastStack,
} from './components/Overlays';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminDashboard } from './views/AdminDashboard';
import { BuyerDashboard } from './views/BuyerDashboard';
import { CustomDevView } from './views/CustomDevView';
import { HomeView } from './views/HomeView';
import { MarketplaceView } from './views/MarketplaceView';
import { PricingView } from './views/PricingView';
import { ProductDetailView } from './views/ProductDetailView';
import { SellerDashboard } from './views/SellerDashboard';
import { UploadSoftwareView } from './views/UploadSoftwareView';

const AppShell: React.FC = () => {
  const { view, role } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-[#090B12] text-[#E6E9F2]">
      <Navbar />

      <main className="flex-1">
        {view === 'home' && <HomeView />}
        {view === 'marketplace' && <MarketplaceView />}
        {view === 'detail' && <ProductDetailView />}
        {view === 'upload' && <UploadSoftwareView />}
        {view === 'pricing' && <PricingView />}
        {view === 'custom' && <CustomDevView />}
        {view === 'dashboard' && (
          <>
            {role === 'buyer' && <BuyerDashboard />}
            {role === 'seller' && <SellerDashboard />}
            {role === 'admin' && <AdminDashboard />}
          </>
        )}
      </main>

      <Footer />

      {/* Overlays */}
      <CartDrawer />
      <CheckoutModal />
      <AuthModal />
      <ConfirmDialog />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

import React, { useState, useEffect } from 'react';
import { db } from './services/db';
import { Sidebar, ViewType } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ToastContainer, ToastMessage, ToastType } from './components/common/Toast';

// Views
import { DashboardView } from './components/views/DashboardView';
import { ProductsView } from './components/views/ProductsView';
import { InventoryView } from './components/views/InventoryView';
import { SalesView } from './components/views/SalesView';
import { ForecastingView } from './components/views/ForecastingView';
import { ReorderView } from './components/views/ReorderView';
import { PurchaseOrdersView } from './components/views/PurchaseOrdersView';
import { SuppliersView } from './components/views/SuppliersView';
import { ReportsView } from './components/views/ReportsView';
import { DatabaseExplorerView } from './components/views/DatabaseExplorerView';
import { SettingsView } from './components/views/SettingsView';

export function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [, setDbVersion] = useState(0);

  // Workflow cross-navigation state
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [poPrefill, setPoPrefill] = useState<{
    productId: string;
    quantity: number;
    supplierId: string;
  } | null>(null);
  const [forecastProductId, setForecastProductId] = useState<string>('');
  const [inventoryOpType, setInventoryOpType] = useState<any>(null);
  const [openNewSaleFlag, setOpenNewSaleFlag] = useState(false);

  // Subscribe to real-time database state mutations
  useEffect(() => {
    const unsubscribe = db.subscribe(() => {
      setDbVersion((v) => v + 1);
    });
    return () => unsubscribe();
  }, []);

  const showToast = (title: string, message?: string, type: ToastType = 'info') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    const newToast: ToastMessage = { id, title, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Global Search
  const handleGlobalSearch = (query: string) => {
    setGlobalSearchTerm(query);
    if (!query.trim()) return;

    // Direct user to products or suppliers depending on search keyword
    const products = db.getProducts();
    const hasProductMatch = products.some(
      (p) =>
        p.product_id.toLowerCase().includes(query.toLowerCase()) ||
        p.product_name.toLowerCase().includes(query.toLowerCase())
    );

    if (hasProductMatch && currentView !== 'products') {
      setCurrentView('products');
    }
  };

  // Cross-module routing helpers
  const handleNavigateToPOWithProduct = (
    productId: string,
    suggestedQuantity: number,
    supplierId: string
  ) => {
    setPoPrefill({ productId, quantity: suggestedQuantity, supplierId });
    setCurrentView('purchase_orders');
  };

  const handleNavigateToForecast = (productId: string) => {
    setForecastProductId(productId);
    setCurrentView('forecasting');
  };

  return (
    <div className="flex h-screen bg-[#090B0F] text-white overflow-hidden font-sans select-text">
      {/* Persistent 11-module Sidebar */}
      <Sidebar
        currentView={currentView}
        onSelectView={(view) => {
          setCurrentView(view);
          setPoPrefill(null);
          setOpenNewSaleFlag(false);
          setInventoryOpType(null);
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <Header
          onSelectView={(view) => setCurrentView(view)}
          onGlobalSearch={handleGlobalSearch}
        />

        {/* Dynamic View Container */}
        <main className="flex-1 overflow-y-auto px-6 py-6 bg-[#090B0F]">
          {currentView === 'dashboard' && (
            <DashboardView
              onNavigate={(view) => setCurrentView(view)}
              onOpenSaleModal={() => {
                setOpenNewSaleFlag(true);
                setCurrentView('sales');
              }}
              onOpenStockModal={() => {
                setInventoryOpType('STOCK_IN');
                setCurrentView('inventory');
              }}
            />
          )}

          {currentView === 'products' && (
            <ProductsView
              onShowToast={showToast}
              initialSearchQuery={globalSearchTerm}
            />
          )}

          {currentView === 'inventory' && (
            <InventoryView
              onShowToast={showToast}
              openOperationType={inventoryOpType}
            />
          )}

          {currentView === 'sales' && (
            <SalesView
              onShowToast={showToast}
              openNewSale={openNewSaleFlag}
            />
          )}

          {currentView === 'forecasting' && (
            <ForecastingView
              onShowToast={showToast}
              selectedProductIdProp={forecastProductId}
            />
          )}

          {currentView === 'reorder' && (
            <ReorderView
              onShowToast={showToast}
              onNavigateToPOWithProduct={handleNavigateToPOWithProduct}
              onNavigateToForecast={handleNavigateToForecast}
            />
          )}

          {currentView === 'purchase_orders' && (
            <PurchaseOrdersView
              onShowToast={showToast}
              prefill={poPrefill}
            />
          )}

          {currentView === 'suppliers' && (
            <SuppliersView onShowToast={showToast} />
          )}

          {currentView === 'reports' && (
            <ReportsView onShowToast={showToast} />
          )}

          {currentView === 'database_explorer' && (
            <DatabaseExplorerView />
          )}

          {currentView === 'settings' && (
            <SettingsView onShowToast={showToast} />
          )}
        </main>
      </div>

      {/* Global Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}

export default App;

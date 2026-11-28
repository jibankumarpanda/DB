import React from 'react';
import {
  LayoutDashboard,
  Package,
  Boxes,
  TrendingUp,
  LineChart,
  RefreshCw,
  ShoppingBag,
  Truck,
  FileBarChart,
  Database,
  Settings,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { db } from '../../services/db';

export type ViewType =
  | 'dashboard'
  | 'products'
  | 'inventory'
  | 'sales'
  | 'forecasting'
  | 'reorder'
  | 'purchase_orders'
  | 'suppliers'
  | 'reports'
  | 'database_explorer'
  | 'settings';

interface SidebarProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onSelectView }) => {
  const recommendations = db.getReorderRecommendations();
  const criticalCount = recommendations.filter((r) => r.priority === 'CRITICAL' || r.priority === 'HIGH').length;

  const navItems: { id: ViewType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'products', label: 'Products', icon: <Package size={18} /> },
    { id: 'inventory', label: 'Inventory', icon: <Boxes size={18} /> },
    { id: 'sales', label: 'Sales', icon: <TrendingUp size={18} /> },
    { id: 'forecasting', label: 'Forecasting', icon: <LineChart size={18} /> },
    {
      id: 'reorder',
      label: 'Reorder Alerts',
      icon: <RefreshCw size={18} />,
      badge: criticalCount > 0 ? criticalCount : undefined,
    },
    { id: 'purchase_orders', label: 'Purchase Orders', icon: <ShoppingBag size={18} /> },
    { id: 'suppliers', label: 'Suppliers', icon: <Truck size={18} /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <FileBarChart size={18} /> },
    { id: 'database_explorer', label: 'Database Explorer', icon: <Database size={18} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  return (
    <aside className="w-64 bg-[#0D1016] border-r border-[#272D37] flex flex-col h-screen select-none shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#272D37] flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#151922] border border-[#272D37] flex items-center justify-center text-[#16A34A] shadow-inner">
          <Database size={20} className="stroke-[2.5]" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-white tracking-wide text-sm font-mono">STOCKCAST</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60">
              DBMS
            </span>
          </div>
          <p className="text-[11px] text-[#9CA3AF] truncate">Inventory Forecasting DB</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
          Core System
        </div>
        {navItems.slice(0, 5).map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-all ${
                active
                  ? 'bg-[#151922] text-white border-l-2 border-white shadow-sm font-semibold'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#11151C]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={active ? 'text-white' : 'text-[#9CA3AF]'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}

        <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
          Procurement & Supply
        </div>
        {navItems.slice(5, 8).map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-all ${
                active
                  ? 'bg-[#151922] text-white border-l-2 border-white shadow-sm font-semibold'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#11151C]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={active ? 'text-white' : 'text-[#9CA3AF]'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-950 text-red-400 border border-red-800/80">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
          Analytics & Engine
        </div>
        {navItems.slice(8).map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-all ${
                active
                  ? 'bg-[#151922] text-white border-l-2 border-white shadow-sm font-semibold'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#11151C]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={active ? 'text-white' : 'text-[#9CA3AF]'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer system status */}
      <div className="p-3 border-t border-[#272D37] bg-[#090B0F]/60">
        <div className="flex items-center justify-between px-2 py-1 text-[11px] text-[#9CA3AF]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
            Engine Active
          </span>
          <span className="font-mono text-[10px] text-gray-500">v1.1 Relational</span>
        </div>
      </div>
    </aside>
  );
};

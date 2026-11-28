import React, { useState } from 'react';
import { Search, Bell, Calendar, User, Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { db } from '../../services/db';
import { ViewType } from './Sidebar';

interface HeaderProps {
  onSelectView: (view: ViewType) => void;
  onGlobalSearch: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onSelectView, onGlobalSearch }) => {
  const [searchValue, setSearchValue] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const recommendations = db.getReorderRecommendations();
  const criticalItems = recommendations.filter((r) => r.priority === 'CRITICAL' || r.priority === 'HIGH');
  const pendingOrders = db.getPurchaseOrders().filter((po) => po.status === 'Pending');

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGlobalSearch(searchValue);
  };

  return (
    <header className="h-16 bg-[#0D1016] border-b border-[#272D37] px-6 flex items-center justify-between z-20 shrink-0">
      {/* Global Search */}
      <form onSubmit={handleSearchSubmit} className="relative w-80 max-w-sm">
        <input
          type="text"
          value={searchValue}
          onChange={(e) => {
            setSearchValue(e.target.value);
            onGlobalSearch(e.target.value);
          }}
          placeholder="Global search (products, suppliers, IDs)..."
          className="w-full bg-[#151922] border border-[#272D37] rounded-md py-1.5 pl-9 pr-3 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-colors"
        />
        <Search className="absolute left-2.5 top-2.5 text-[#9CA3AF]" size={14} />
      </form>

      {/* Right side widgets */}
      <div className="flex items-center gap-5">
        {/* Date Display */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#9CA3AF] bg-[#11151C] px-3 py-1.5 rounded-md border border-[#272D37]">
          <Calendar size={13} className="text-gray-400" />
          <span>{currentDate}</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-md bg-[#151922] border border-[#272D37] text-gray-300 hover:text-white hover:border-gray-500 transition-colors"
            title="Notifications"
          >
            <Bell size={16} />
            {criticalItems.length + pendingOrders.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DC2626] text-[10px] font-bold text-white flex items-center justify-center border-2 border-[#0D1016]">
                {criticalItems.length + pendingOrders.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#151922] border border-[#272D37] rounded-lg shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 border-b border-[#272D37] flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">System Alerts</span>
                <span className="text-[11px] text-[#9CA3AF]">{criticalItems.length + pendingOrders.length} pending</span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[#272D37]/50 text-xs">
                {criticalItems.length === 0 && pendingOrders.length === 0 ? (
                  <div className="p-4 text-center text-[#9CA3AF] text-xs">
                    <CheckCircle2 size={24} className="mx-auto mb-1 text-[#16A34A]" />
                    All stock levels healthy. Zero pending alerts.
                  </div>
                ) : (
                  <>
                    {criticalItems.map((item) => (
                      <div
                        key={item.product_id}
                        onClick={() => {
                          setShowNotifications(false);
                          onSelectView('reorder');
                        }}
                        className="p-3 hover:bg-[#11151C] cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2 text-red-400 font-semibold mb-0.5">
                          <AlertTriangle size={13} />
                          <span>{item.priority === 'CRITICAL' ? 'Critical Stock' : 'Low Stock'}</span>
                        </div>
                        <p className="text-white text-xs truncate">{item.product_name}</p>
                        <p className="text-[#9CA3AF] text-[11px]">
                          Available: <strong className="text-white">{item.current_stock}</strong> / Reorder:{' '}
                          {item.reorder_level}
                        </p>
                      </div>
                    ))}

                    {pendingOrders.map((po) => (
                      <div
                        key={po.po_id}
                        onClick={() => {
                          setShowNotifications(false);
                          onSelectView('purchase_orders');
                        }}
                        className="p-3 hover:bg-[#11151C] cursor-pointer transition-colors"
                      >
                        <div className="text-amber-400 font-semibold mb-0.5">Pending Purchase Order</div>
                        <p className="text-white text-xs">{po.po_id}</p>
                        <p className="text-[#9CA3AF] text-[11px]">
                          Awaiting authorization • ${po.total_amount.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-[#272D37]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neutral-700 to-neutral-900 border border-[#272D37] flex items-center justify-center text-white font-semibold text-xs shadow">
            SS
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-white leading-tight">Shreya Sinha</div>
            <div className="flex items-center gap-1 mt-0.5">
              <Shield size={10} className="text-[#16A34A]" />
              <span className="text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider">Administrator</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

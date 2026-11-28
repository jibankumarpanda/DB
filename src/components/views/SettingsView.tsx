import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  RotateCcw,
  Download,
  Shield,
  Save,
  CheckCircle,
  Database
} from 'lucide-react';
import { db } from '../../services/db';
import { AppSettings, ForecastPeriod } from '../../types/db';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface SettingsViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onShowToast }) => {
  const currentSettings = db.getSettings();
  const [settings, setSettings] = useState<AppSettings>(currentSettings);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings(settings);
    onShowToast('Settings Saved', 'Application and database preferences updated.', 'success');
  };

  const handleConfirmReset = () => {
    db.resetToDefault();
    setSettings(db.getSettings());
    onShowToast(
      'Database Re-initialized',
      'Purged current storage and re-seeded 22 products, 8 suppliers, 60+ sales, and initial purchase orders.',
      'success'
    );
  };

  const handleExportJSON = () => {
    const payload = {
      exportTimestamp: new Date().toISOString(),
      products: db.getProducts(),
      suppliers: db.getSuppliers(),
      inventory: db.getInventory(),
      sales: db.getSales(),
      transactions: db.getTransactions(),
      forecasts: db.getForecasts(),
      purchaseOrders: db.getPurchaseOrders(),
      purchaseOrderItems: db.getPurchaseOrderItems(),
      settings: db.getSettings(),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inventory_forecasting_db_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Database Dump Exported', 'Full JSON database backup downloaded.', 'info');
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      {/* Top Banner */}
      <div className="bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <SettingsIcon size={20} className="text-white" />
          System Settings & Database Controls
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1">
          Configure business rules, replenishment calculation multipliers, forecast defaults, and database maintenance tools.
        </p>
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleSaveSettings} className="bg-[#151922] p-6 rounded-xl border border-[#272D37] space-y-6 text-xs">
        <div>
          <h3 className="text-sm font-bold text-white mb-3">Inventory & Forecasting Policies</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Default Forecast Horizon</label>
              <select
                value={settings.defaultForecastPeriod}
                onChange={(e) =>
                  setSettings({ ...settings, defaultForecastPeriod: e.target.value as ForecastPeriod })
                }
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              >
                <option value="7_DAYS">7 Days</option>
                <option value="30_DAYS">30 Days (Standard Month)</option>
                <option value="90_DAYS">90 Days (Quarterly)</option>
                <option value="6_MONTHS">6 Months</option>
              </select>
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Default Supplier Lead Time (Days)</label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.defaultLeadTimeDays}
                onChange={(e) => setSettings({ ...settings, defaultLeadTimeDays: parseInt(e.target.value) || 7 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Safety Stock Multiplier</label>
              <input
                type="number"
                step="0.05"
                min="1.0"
                max="3.0"
                value={settings.safetyStockFactor}
                onChange={(e) => setSettings({ ...settings, safetyStockFactor: parseFloat(e.target.value) || 1.25 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
              <span className="text-[10px] text-gray-500 mt-0.5 block">Factor applied to minimum reorder threshold</span>
            </div>

            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Low Stock Threshold Multiplier</label>
              <input
                type="number"
                step="0.1"
                min="1.0"
                max="2.5"
                value={settings.lowStockThresholdFactor}
                onChange={(e) => setSettings({ ...settings, lowStockThresholdFactor: parseFloat(e.target.value) || 1.5 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
              <span className="text-[10px] text-gray-500 mt-0.5 block">Determines Yellow/Amber warning alert range</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#272D37]">
          <h3 className="text-sm font-bold text-white mb-3">Localization & Presentation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Currency Symbol</label>
              <input
                type="text"
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Date Display Format</label>
              <input
                type="text"
                disabled
                value="YYYY-MM-DD (ISO 8601 Standard)"
                className="w-full bg-[#11151C]/50 border border-[#272D37] rounded p-2 text-gray-500 font-mono cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button type="submit" className="btn-white">
            <Save size={13} />
            Save Configuration
          </button>
        </div>
      </form>

      {/* Database Operations & Seed Data Reset */}
      <div className="bg-[#151922] p-6 rounded-xl border border-[#272D37] space-y-4 text-xs">
        <div>
          <h3 className="text-sm font-bold text-white">Database Backup & Re-initialization</h3>
          <p className="text-[#9CA3AF] text-xs mt-1">
            Tools for academic presentation demonstration, data exports, and re-seeding default database records.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button onClick={handleExportJSON} className="btn-secondary">
            <Download size={13} />
            Export Full Database Dump (JSON)
          </button>
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="btn-red"
          >
            <RotateCcw size={13} />
            Reset to Default Seed Data
          </button>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset Entire Database?"
        message="This will purge all custom modifications, sales, transactions, and purchase orders and re-load the pristine academic demonstration dataset (22 products, 8 suppliers, 60+ sales)."
        confirmLabel="Confirm Full Reset"
        isDestructive={true}
      />
    </div>
  );
};

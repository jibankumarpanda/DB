import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  Search,
  Download,
  Filter,
  DollarSign,
  Calendar,
  Receipt,
  Package,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { db } from '../../services/db';
import { Sale } from '../../types/db';
import { Modal } from '../common/Modal';

interface SalesViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  openNewSale?: boolean;
}

export const SalesView: React.FC<SalesViewProps> = ({ onShowToast, openNewSale = false }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductFilter, setSelectedProductFilter] = useState('ALL');
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(openNewSale);

  // Form State
  const [saleProductId, setSaleProductId] = useState('');
  const [saleQuantity, setSaleQuantity] = useState(1);
  const [formError, setFormError] = useState('');

  const products = db.getProducts();
  const sales = db.getSales();

  const selectedProduct = products.find((p) => p.product_id === saleProductId) || products[0];
  const currentStock = selectedProduct ? db.getProductStock(selectedProduct.product_id) : 0;
  const computedTotal = selectedProduct ? (selectedProduct.unit_price * saleQuantity).toFixed(2) : '0.00';

  const handleOpenSaleModal = () => {
    setSaleProductId(products[0]?.product_id || '');
    setSaleQuantity(1);
    setFormError('');
    setIsSaleModalOpen(true);
  };

  const handleCommitSale = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!saleProductId) {
      setFormError('Please select a product.');
      return;
    }
    if (saleQuantity <= 0) {
      setFormError('Sale quantity must be greater than zero.');
      return;
    }

    const res = db.recordSale(saleProductId, saleQuantity);
    if (!res.success) {
      setFormError(res.error || 'Sale failed.');
      onShowToast('Sale Transaction Rejected', res.error, 'error');
      return;
    }

    setIsSaleModalOpen(false);
    onShowToast(
      'Sale Recorded Successfully',
      `Invoice #${res.saleId} issued for ${saleQuantity}x ${selectedProduct.product_name}. Total: $${computedTotal}.`,
      'success'
    );
  };

  // Filtered Sales
  const filteredSales = useMemo(() => {
    return sales
      .filter((s) => {
        const prod = products.find((p) => p.product_id === s.product_id);
        const prodName = prod ? prod.product_name.toLowerCase() : '';
        const matchesSearch =
          s.sale_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.product_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prodName.includes(searchQuery.toLowerCase());
        const matchesProd = selectedProductFilter === 'ALL' || s.product_id === selectedProductFilter;
        return matchesSearch && matchesProd;
      })
      .sort((a, b) => new Date(b.sale_date).getTime() - new Date(a.sale_date).getTime());
  }, [sales, products, searchQuery, selectedProductFilter]);

  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.total_amount, 0);
  const totalUnitsSold = sales.reduce((sum, s) => sum + s.quantity_sold, 0);

  const handleExportCSV = () => {
    const headers = ['Sale ID', 'Product ID', 'Product Name', 'Quantity Sold', 'Unit Price', 'Total Amount', 'Sale Date'];
    const rows = filteredSales.map((s) => {
      const p = products.find((prod) => prod.product_id === s.product_id);
      return [
        `"${s.sale_id}"`,
        `"${s.product_id}"`,
        `"${p ? p.product_name.replace(/"/g, '""') : 'N/A'}"`,
        s.quantity_sold,
        s.unit_price.toFixed(2),
        s.total_amount.toFixed(2),
        `"${s.sale_date}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sales_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Export Complete', 'Exported sales transactions to CSV.', 'info');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <TrendingUp size={20} className="text-white" />
            Sales Transactions & Billing Records
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Atomic transaction pipeline: logging sales deducts inventory, posts transaction receipts, and updates forecasting history.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button onClick={handleExportCSV} className="btn-secondary text-xs">
            <Download size={13} />
            Export CSV
          </button>
          <button onClick={handleOpenSaleModal} className="btn-white text-xs">
            <Plus size={14} />
            Record New Sale
          </button>
        </div>
      </div>

      {/* Summary KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/60 border border-emerald-800/80 flex items-center justify-center text-[#16A34A]">
            <DollarSign size={20} />
          </div>
          <div>
            <span className="text-[#9CA3AF] text-xs">Gross Revenue</span>
            <div className="text-xl font-bold text-white font-mono">
              ${totalSalesRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-950/60 border border-blue-800/80 flex items-center justify-center text-blue-400">
            <Package size={20} />
          </div>
          <div>
            <span className="text-[#9CA3AF] text-xs">Total Units Dispatched</span>
            <div className="text-xl font-bold text-white font-mono">{totalUnitsSold.toLocaleString()} units</div>
          </div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-950/60 border border-purple-800/80 flex items-center justify-center text-purple-400">
            <Receipt size={20} />
          </div>
          <div>
            <span className="text-[#9CA3AF] text-xs">Total Invoices</span>
            <div className="text-xl font-bold text-white font-mono">{sales.length} transactions</div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-[#151922] p-4 rounded-xl border border-[#272D37] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by sale ID, product SKU, or name..."
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md py-1.5 pl-8 pr-3 text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white transition-colors"
            />
            <Search className="absolute left-2.5 top-2 text-[#9CA3AF]" size={13} />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={13} className="text-[#9CA3AF]" />
            <select
              value={selectedProductFilter}
              onChange={(e) => setSelectedProductFilter(e.target.value)}
              className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-white"
            >
              <option value="ALL">All Products ({products.length})</option>
              {products.map((p) => (
                <option key={p.product_id} value={p.product_id}>
                  {p.product_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-[#9CA3AF] text-[11px] font-mono">
          Showing {filteredSales.length} recorded sales
        </div>
      </div>

      {/* Sales Data Table */}
      <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">Sale ID</th>
                <th className="px-4 py-3 font-semibold">Product Name</th>
                <th className="px-4 py-3 font-semibold">Product SKU</th>
                <th className="px-4 py-3 font-semibold text-right">Quantity Sold</th>
                <th className="px-4 py-3 font-semibold text-right">Unit Price</th>
                <th className="px-4 py-3 font-semibold text-right">Total Amount</th>
                <th className="px-4 py-3 font-semibold">Sale Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#9CA3AF]">
                    <Receipt size={32} className="mx-auto mb-2 text-gray-600" />
                    No sales records found matching query criteria.
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => {
                  const product = products.find((p) => p.product_id === s.product_id);
                  return (
                    <tr key={s.sale_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{s.sale_id}</td>
                      <td className="px-4 py-3 font-medium text-white max-w-[200px] truncate">
                        {product ? product.product_name : 'Unknown Product'}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#9CA3AF] text-[11px]">{s.product_id}</td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-white text-sm">
                        {s.quantity_sold}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">
                        ${s.unit_price.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-[#16A34A] text-sm">
                        ${s.total_amount.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">
                        {new Date(s.sale_date).toLocaleDateString()} {new Date(s.sale_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record New Sale Modal */}
      <Modal
        isOpen={isSaleModalOpen}
        onClose={() => setIsSaleModalOpen(false)}
        title="Record New Customer Sale"
        subtitle="Automatic stock verification, invoice calculation, and ledger commitment"
        maxWidth="md"
      >
        <form onSubmit={handleCommitSale} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded text-red-300">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Select Product *</label>
            <select
              value={saleProductId}
              onChange={(e) => setSaleProductId(e.target.value)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
            >
              {products.map((p) => {
                const stock = db.getProductStock(p.product_id);
                return (
                  <option key={p.product_id} value={p.product_id}>
                    {p.product_name} (${p.unit_price.toFixed(2)}) — Available: {stock}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="bg-[#11151C] p-3 rounded border border-[#272D37] flex items-center justify-between">
            <div>
              <span className="text-[#9CA3AF] block text-[11px]">Catalog Price</span>
              <span className="text-white font-mono font-bold text-sm">
                ${selectedProduct?.unit_price.toFixed(2) || '0.00'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[#9CA3AF] block text-[11px]">Available Warehouse Stock</span>
              <span
                className={`font-mono font-bold text-sm ${
                  currentStock < saleQuantity ? 'text-[#DC2626]' : 'text-[#16A34A]'
                }`}
              >
                {currentStock} units
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Quantity to Sell *</label>
            <input
              type="number"
              min="1"
              required
              value={saleQuantity}
              onChange={(e) => setSaleQuantity(parseInt(e.target.value) || 1)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
            />
          </div>

          <div className="p-4 bg-[#090B0F] rounded-lg border border-[#272D37] flex items-center justify-between">
            <span className="text-[#9CA3AF] text-sm">Total Sale Value:</span>
            <span className="text-xl font-bold font-mono text-[#16A34A]">${computedTotal}</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272D37]">
            <button type="button" onClick={() => setIsSaleModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-white">
              Confirm & Issue Invoice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

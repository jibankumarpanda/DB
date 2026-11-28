import React, { useState, useMemo } from 'react';
import {
  Boxes,
  ArrowUpCircle,
  ArrowDownCircle,
  RotateCcw,
  SlidersHorizontal,
  Search,
  Filter,
  History,
  CheckCircle,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import { db } from '../../services/db';
import { TransactionType } from '../../types/db';
import { Modal } from '../common/Modal';

interface InventoryViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  openOperationType?: TransactionType | null;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ onShowToast, openOperationType }) => {
  const [activeTab, setActiveTab] = useState<'balances' | 'movements'>('balances');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Operation Modal State
  const [isOpModalOpen, setIsOpModalOpen] = useState(!!openOperationType);
  const [opType, setOpType] = useState<TransactionType>(openOperationType || 'STOCK_IN');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [opQuantity, setOpQuantity] = useState<number>(10);
  const [opReason, setOpReason] = useState('Routine warehouse replenishment');
  const [opNotes, setOpNotes] = useState('');
  const [formError, setFormError] = useState('');

  const products = db.getProducts();
  const inventory = db.getInventory();
  const transactions = db.getTransactions();

  const handleOpenOp = (type: TransactionType, prodId?: string) => {
    setOpType(type);
    setSelectedProductId(prodId || products[0]?.product_id || '');
    setOpQuantity(type === 'STOCK_OUT' ? 5 : 10);
    setOpReason(
      type === 'STOCK_IN'
        ? 'Restocking purchase order fulfillment'
        : type === 'STOCK_OUT'
        ? 'Warehouse internal usage / demo dispatch'
        : type === 'RETURN'
        ? 'Customer order return & restocking'
        : 'Stock count audit reconciliation'
    );
    setOpNotes('');
    setFormError('');
    setIsOpModalOpen(true);
  };

  const handleExecuteOperation = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedProductId) {
      setFormError('Please select a product.');
      return;
    }
    if (opType !== 'MANUAL_ADJUSTMENT' && opQuantity <= 0) {
      setFormError('Transaction quantity must be greater than zero.');
      return;
    }
    if (opType === 'MANUAL_ADJUSTMENT' && opQuantity === 0) {
      setFormError('Adjustment quantity cannot be zero.');
      return;
    }
    if (!opReason.trim()) {
      setFormError('A transaction reason is required for DBMS audit logging.');
      return;
    }

    const res = db.updateInventoryStock(selectedProductId, opType, opQuantity, opReason, opNotes, 'Administrator');

    if (!res.success) {
      setFormError(res.error || 'Transaction rejected by database.');
      onShowToast('Stock Operation Failed', res.error, 'error');
      return;
    }

    setIsOpModalOpen(false);
    onShowToast(
      'Transaction Committed',
      `${opType.replace('_', ' ')}: ${opQuantity} units updated for product ${selectedProductId}.`,
      'success'
    );
  };

  // Filtered Inventory Balances
  const filteredBalances = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.product_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [products, searchQuery]);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.transaction_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.product_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.reason.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'ALL' || t.transaction_type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [transactions, searchQuery, typeFilter]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Quick Operations Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Boxes size={20} className="text-[#16A34A]" />
            Inventory Balances & Stock Operations
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Maintain transactional stock invariants, execute audited stock-ins/outs, and inspect movement ledgers.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button onClick={() => handleOpenOp('STOCK_IN')} className="btn-green text-xs">
            <ArrowUpCircle size={14} />
            Stock In
          </button>
          <button onClick={() => handleOpenOp('STOCK_OUT')} className="btn-red text-xs">
            <ArrowDownCircle size={14} />
            Stock Out
          </button>
          <button onClick={() => handleOpenOp('RETURN')} className="btn-secondary text-xs">
            <RotateCcw size={14} />
            Process Return
          </button>
          <button onClick={() => handleOpenOp('MANUAL_ADJUSTMENT')} className="btn-secondary text-xs">
            <SlidersHorizontal size={14} />
            Adjustment
          </button>
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#151922] p-3 rounded-xl border border-[#272D37] text-xs">
        <div className="flex items-center gap-1 bg-[#11151C] p-1 rounded-lg border border-[#272D37] w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('balances')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md font-medium transition-all ${
              activeTab === 'balances' ? 'bg-white text-black font-semibold' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Boxes size={13} />
            Stock Balances ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('movements')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md font-medium transition-all ${
              activeTab === 'movements' ? 'bg-white text-black font-semibold' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <History size={13} />
            Movement Ledger ({transactions.length})
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-1 max-w-sm justify-end">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product, SKU, or transaction ID..."
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md py-1.5 pl-8 pr-3 text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white text-xs"
            />
            <Search className="absolute left-2.5 top-2 text-[#9CA3AF]" size={13} />
          </div>

          {activeTab === 'movements' && (
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-white"
            >
              <option value="ALL">All Types</option>
              <option value="STOCK_IN">Stock In</option>
              <option value="STOCK_OUT">Stock Out</option>
              <option value="RETURN">Return</option>
              <option value="MANUAL_ADJUSTMENT">Adjustment</option>
              <option value="SALE_DEDUCTION">Sale Deduction</option>
              <option value="PO_RECEIPT">PO Receipt</option>
            </select>
          )}
        </div>
      </div>

      {/* Main View Display */}
      {activeTab === 'balances' ? (
        <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product Name</th>
                  <th className="px-4 py-3 font-semibold">SKU / Product ID</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold text-right">Available Stock</th>
                  <th className="px-4 py-3 font-semibold text-right">Reorder Threshold</th>
                  <th className="px-4 py-3 font-semibold">Stock Status</th>
                  <th className="px-4 py-3 font-semibold">Last Updated</th>
                  <th className="px-4 py-3 font-semibold text-center">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272D37]/50">
                {filteredBalances.map((p) => {
                  const stock = db.getProductStock(p.product_id);
                  const statusInfo = db.getStockStatus(p.product_id);
                  const inv = inventory.find((i) => i.product_id === p.product_id);

                  let badgeBg = 'bg-emerald-950 text-emerald-400 border-emerald-800/80';
                  if (statusInfo.status === 'LOW') badgeBg = 'bg-amber-950 text-amber-400 border-amber-800/80';
                  else if (statusInfo.status === 'CRITICAL') badgeBg = 'bg-red-950 text-red-400 border-red-800/80';
                  else if (statusInfo.status === 'OUT_OF_STOCK') badgeBg = 'bg-rose-950 text-rose-300 border-rose-900';

                  return (
                    <tr key={p.product_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-3 font-medium text-white max-w-[220px] truncate">{p.product_name}</td>
                      <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{p.product_id}</td>
                      <td className="px-4 py-3 text-[#9CA3AF]">{p.category}</td>
                      <td className="px-4 py-3 font-mono text-right text-base font-bold text-white">
                        {stock.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">{p.reorder_level}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${badgeBg}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">
                        {inv?.last_updated ? new Date(inv.last_updated).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenOp('STOCK_IN', p.product_id)}
                            className="px-2 py-1 rounded bg-emerald-950/60 text-emerald-400 hover:bg-emerald-900 border border-emerald-800/60 text-[10px] font-semibold"
                          >
                            + In
                          </button>
                          <button
                            onClick={() => handleOpenOp('STOCK_OUT', p.product_id)}
                            className="px-2 py-1 rounded bg-red-950/60 text-red-400 hover:bg-red-900 border border-red-800/60 text-[10px] font-semibold"
                          >
                            - Out
                          </button>
                          <button
                            onClick={() => handleOpenOp('MANUAL_ADJUSTMENT', p.product_id)}
                            className="px-2 py-1 rounded bg-[#151922] text-[#9CA3AF] hover:text-white border border-[#272D37] text-[10px]"
                          >
                            Adj
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Product Name</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold text-right">Units</th>
                  <th className="px-4 py-3 font-semibold">Reason</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272D37]/50">
                {filteredTransactions.map((txn) => {
                  const product = products.find((p) => p.product_id === txn.product_id);
                  const isPositive = txn.quantity > 0;
                  return (
                    <tr key={txn.transaction_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{txn.transaction_id}</td>
                      <td className="px-4 py-3 text-white font-medium max-w-[180px] truncate">
                        {product ? product.product_name : 'Unknown Product'}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#9CA3AF] text-[11px]">{txn.product_id}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            txn.transaction_type.includes('IN') ||
                            txn.transaction_type === 'RETURN' ||
                            txn.transaction_type === 'PO_RECEIPT'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                              : 'bg-red-950 text-red-400 border border-red-800/60'
                          }`}
                        >
                          {txn.transaction_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3 font-mono text-right font-bold text-sm ${
                          isPositive ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {isPositive ? `+${txn.quantity}` : txn.quantity}
                      </td>
                      <td className="px-4 py-3 text-[#9CA3AF] max-w-[200px] truncate">{txn.reason}</td>
                      <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">{txn.user || 'Administrator'}</td>
                      <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">
                        {new Date(txn.transaction_date).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transaction Operation Modal */}
      <Modal
        isOpen={isOpModalOpen}
        onClose={() => setIsOpModalOpen(false)}
        title={`Execute Inventory ${opType.replace('_', ' ')}`}
        subtitle="Audited stock modification with database invariant enforcement"
        maxWidth="md"
      >
        <form onSubmit={handleExecuteOperation} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded text-red-300">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Operation Type</label>
            <div className="grid grid-cols-4 gap-2">
              {(['STOCK_IN', 'STOCK_OUT', 'RETURN', 'MANUAL_ADJUSTMENT'] as TransactionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOpType(t)}
                  className={`py-1.5 px-2 rounded text-[11px] font-semibold border transition-all ${
                    opType === t
                      ? 'bg-white text-black border-white'
                      : 'bg-[#11151C] text-[#9CA3AF] border-[#272D37] hover:text-white'
                  }`}
                >
                  {t === 'STOCK_IN'
                    ? 'Stock In'
                    : t === 'STOCK_OUT'
                    ? 'Stock Out'
                    : t === 'RETURN'
                    ? 'Return'
                    : 'Adjust'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Product *</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
            >
              {products.map((p) => {
                const stock = db.getProductStock(p.product_id);
                return (
                  <option key={p.product_id} value={p.product_id}>
                    {p.product_name} ({p.product_id}) — Stock: {stock}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[#9CA3AF] font-medium">
                {opType === 'MANUAL_ADJUSTMENT' ? 'Signed Delta Quantity (e.g. +5 or -5)' : 'Quantity *'}
              </label>
              <span className="text-[11px] text-[#9CA3AF]">
                Available: <strong className="text-white">{db.getProductStock(selectedProductId)}</strong>
              </span>
            </div>
            <input
              type="number"
              required
              value={opQuantity}
              onChange={(e) => setOpQuantity(parseInt(e.target.value) || 0)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Reason *</label>
            <input
              type="text"
              required
              value={opReason}
              onChange={(e) => setOpReason(e.target.value)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              placeholder="e.g. Regular replenishment, shelf damage, quarterly audit"
            />
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Notes / Reference No. (Optional)</label>
            <textarea
              rows={2}
              value={opNotes}
              onChange={(e) => setOpNotes(e.target.value)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              placeholder="Invoice number, carrier details, inspection notes..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272D37]">
            <button type="button" onClick={() => setIsOpModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              className={opType === 'STOCK_OUT' ? 'btn-red' : opType === 'STOCK_IN' ? 'btn-green' : 'btn-white'}
            >
              {opType === 'STOCK_IN'
                ? 'Confirm Stock In'
                : opType === 'STOCK_OUT'
                ? 'Confirm Stock Out'
                : opType === 'RETURN'
                ? 'Process Return'
                : 'Commit Adjustment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

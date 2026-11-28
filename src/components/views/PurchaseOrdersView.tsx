import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Truck,
  XCircle,
  Clock,
  Eye,
  Trash2,
  PackageCheck
} from 'lucide-react';
import { db } from '../../services/db';
import { PurchaseOrder, POStatus } from '../../types/db';
import { Modal } from '../common/Modal';

interface PurchaseOrdersViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  prefill?: { productId: string; quantity: number; supplierId: string } | null;
}

export const PurchaseOrdersView: React.FC<PurchaseOrdersViewProps> = ({ onShowToast, prefill }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(!!prefill);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // Synchronize prefill state when receiving product from reorder recommendation
  React.useEffect(() => {
    if (prefill) {
      setFormSupplierId(prefill.supplierId);
      setOrderItems([
        {
          productId: prefill.productId,
          quantity: prefill.quantity,
          unitPrice: products.find((p) => p.product_id === prefill.productId)?.unit_price || 20,
        },
      ]);
      setIsCreateModalOpen(true);
    }
  }, [prefill]);

  // Form State
  const suppliers = db.getSuppliers();
  const products = db.getProducts();

  const [formSupplierId, setFormSupplierId] = useState(
    prefill?.supplierId || suppliers[0]?.supplier_id || ''
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [formNotes, setFormNotes] = useState('');
  const [orderItems, setOrderItems] = useState<{ productId: string; quantity: number; unitPrice: number }[]>(
    prefill
      ? [
          {
            productId: prefill.productId,
            quantity: prefill.quantity,
            unitPrice: products.find((p) => p.product_id === prefill.productId)?.unit_price || 20,
          },
        ]
      : [
          {
            productId: products[0]?.product_id || '',
            quantity: 25,
            unitPrice: products[0]?.unit_price || 20,
          },
        ]
  );
  const [formError, setFormError] = useState('');

  const purchaseOrders = db.getPurchaseOrders();

  const filteredPOs = useMemo(() => {
    return purchaseOrders.filter((po) => {
      const supplier = suppliers.find((s) => s.supplier_id === po.supplier_id);
      const supplierName = supplier ? supplier.supplier_name.toLowerCase() : '';
      const matchesSearch =
        po.po_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        po.supplier_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        supplierName.includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || po.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [purchaseOrders, suppliers, searchQuery, statusFilter]);

  const handleAddItemRow = () => {
    setOrderItems([
      ...orderItems,
      {
        productId: products[0]?.product_id || '',
        quantity: 10,
        unitPrice: products[0]?.unit_price || 15,
      },
    ]);
  };

  const handleRemoveItemRow = (idx: number) => {
    if (orderItems.length <= 1) return;
    setOrderItems(orderItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, value: any) => {
    const updated = [...orderItems];
    if (field === 'productId') {
      const prod = products.find((p) => p.product_id === value);
      updated[idx].productId = value;
      if (prod) updated[idx].unitPrice = prod.unit_price;
    } else if (field === 'quantity') {
      updated[idx].quantity = Math.max(1, parseInt(value) || 1);
    } else if (field === 'unitPrice') {
      updated[idx].unitPrice = Math.max(0, parseFloat(value) || 0);
    }
    setOrderItems(updated);
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const res = db.createPurchaseOrder(formSupplierId, orderItems, expectedDeliveryDate, formNotes);
    if (!res.success) {
      setFormError(res.error || 'Failed to create purchase order.');
      onShowToast('PO Creation Rejected', res.error, 'error');
      return;
    }

    setIsCreateModalOpen(false);
    onShowToast('Purchase Order Created', `Purchase Order ${res.poId} issued successfully.`, 'success');
  };

  const handleUpdateStatus = (poId: string, newStatus: POStatus) => {
    const res = db.updatePOStatus(poId, newStatus);
    if (!res.success) {
      onShowToast('Status Update Failed', res.error, 'error');
    } else {
      if (newStatus === 'Received') {
        onShowToast(
          'Inventory Replenished',
          `Purchase Order ${poId} marked Received. Stock has been incremented in the database.`,
          'success'
        );
      } else {
        onShowToast('Order Status Updated', `PO ${poId} transitioned to ${newStatus}.`, 'info');
      }
    }
  };

  const totalPOTotal = orderItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShoppingBag size={20} className="text-white" />
            Purchase Order Management
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            End-to-end procurement lifecycle: Draft → Pending → Approved → Ordered → Received (with atomic stock intake).
          </p>
        </div>
        <button
          onClick={() => {
            setFormError('');
            setIsCreateModalOpen(true);
          }}
          className="btn-white text-xs shrink-0"
        >
          <Plus size={14} />
          Create Purchase Order
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#151922] p-4 rounded-xl border border-[#272D37] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by PO number, supplier ID, or name..."
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md py-1.5 pl-8 pr-3 text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white transition-colors"
            />
            <Search className="absolute left-2.5 top-2 text-[#9CA3AF]" size={13} />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={13} className="text-[#9CA3AF]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-white"
            >
              <option value="ALL">All Statuses ({purchaseOrders.length})</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Ordered">Ordered</option>
              <option value="Received">Received</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="text-[#9CA3AF] text-[11px] font-mono">
          Showing {filteredPOs.length} purchase orders
        </div>
      </div>

      {/* Purchase Orders Table */}
      <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">PO Number</th>
                <th className="px-4 py-3 font-semibold">Supplier</th>
                <th className="px-4 py-3 font-semibold text-right">Items / Units</th>
                <th className="px-4 py-3 font-semibold text-right">Total Amount</th>
                <th className="px-4 py-3 font-semibold">Order Date</th>
                <th className="px-4 py-3 font-semibold">Expected Delivery</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-center">Lifecycle Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {filteredPOs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#9CA3AF]">
                    <ShoppingBag size={32} className="mx-auto mb-2 text-gray-600" />
                    No purchase orders found matching current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredPOs.map((po) => {
                  const supplier = suppliers.find((s) => s.supplier_id === po.supplier_id);
                  const items = db.getPurchaseOrderItems(po.po_id);
                  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);

                  let statusBadge = 'bg-[#151922] text-gray-400 border-[#272D37]';
                  if (po.status === 'Pending') statusBadge = 'bg-amber-950 text-amber-400 border-amber-800/80';
                  else if (po.status === 'Approved') statusBadge = 'bg-blue-950 text-blue-400 border-blue-800/80';
                  else if (po.status === 'Ordered') statusBadge = 'bg-purple-950 text-purple-400 border-purple-800/80';
                  else if (po.status === 'Received') statusBadge = 'bg-emerald-950 text-emerald-400 border-emerald-800/80';
                  else if (po.status === 'Cancelled') statusBadge = 'bg-red-950 text-red-400 border-red-800/80';

                  return (
                    <tr key={po.po_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{po.po_id}</td>
                      <td className="px-4 py-3 font-medium text-white max-w-[180px] truncate">
                        {supplier ? supplier.supplier_name : po.supplier_id}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-white">
                        {items.length} items ({totalUnits} units)
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-white">
                        ${po.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">{po.order_date}</td>
                      <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">{po.expected_delivery}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${statusBadge}`}>
                          {po.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedPO(po);
                              setIsDetailsModalOpen(true);
                            }}
                            className="p-1 rounded bg-[#151922] border border-[#272D37] text-gray-400 hover:text-white"
                            title="View PO Details"
                          >
                            <Eye size={12} />
                          </button>

                          {po.status === 'Pending' && (
                            <button
                              onClick={() => handleUpdateStatus(po.po_id, 'Approved')}
                              className="btn-green text-[10px] py-0.5 px-2"
                              title="Approve Order"
                            >
                              Approve
                            </button>
                          )}

                          {po.status === 'Approved' && (
                            <button
                              onClick={() => handleUpdateStatus(po.po_id, 'Ordered')}
                              className="btn-white text-[10px] py-0.5 px-2"
                              title="Mark as Transmitted/Ordered"
                            >
                              Dispatch
                            </button>
                          )}

                          {po.status === 'Ordered' && (
                            <button
                              onClick={() => handleUpdateStatus(po.po_id, 'Received')}
                              className="btn-green text-[10px] py-0.5 px-2"
                              title="Receive Goods into Inventory"
                            >
                              <PackageCheck size={11} />
                              Receive
                            </button>
                          )}

                          {po.status !== 'Received' && po.status !== 'Cancelled' && (
                            <button
                              onClick={() => handleUpdateStatus(po.po_id, 'Cancelled')}
                              className="p-1 rounded text-red-500 hover:text-red-400 hover:bg-red-950/40"
                              title="Cancel PO"
                            >
                              <XCircle size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Purchase Order Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Draft New Purchase Order"
        subtitle="Multi-product supplier requisition with automated line subtotaling"
        maxWidth="2xl"
      >
        <form onSubmit={handleCreatePO} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded text-red-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Select Supplier *</label>
              <select
                value={formSupplierId}
                onChange={(e) => setFormSupplierId(e.target.value)}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              >
                {suppliers.map((s) => (
                  <option key={s.supplier_id} value={s.supplier_id}>
                    {s.supplier_name} ({s.supplier_id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Expected Delivery Date *</label>
              <input
                type="date"
                required
                value={expectedDeliveryDate}
                onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white">Purchase Order Line Items</span>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="btn-secondary text-[11px] py-1 px-2.5"
              >
                <Plus size={12} />
                Add Item
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {orderItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 bg-[#11151C] p-2.5 rounded border border-[#272D37] items-center"
                >
                  <div className="col-span-5">
                    <select
                      value={item.productId}
                      onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                      className="w-full bg-[#151922] border border-[#272D37] rounded p-1.5 text-white text-[11px]"
                    >
                      {products.map((p) => (
                        <option key={p.product_id} value={p.product_id}>
                          {p.product_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      placeholder="Qty"
                      className="w-full bg-[#151922] border border-[#272D37] rounded p-1.5 text-white font-mono text-[11px]"
                    />
                  </div>
                  <div className="col-span-3 text-right font-mono text-white text-[11px] font-semibold">
                    ${(item.quantity * item.unitPrice).toFixed(2)}
                  </div>
                  <div className="col-span-1 text-center">
                    <button
                      type="button"
                      disabled={orderItems.length <= 1}
                      onClick={() => handleRemoveItemRow(idx)}
                      className="text-[#9CA3AF] hover:text-red-400 disabled:opacity-30"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#090B0F] rounded-lg border border-[#272D37] flex items-center justify-between">
            <span className="text-[#9CA3AF] text-xs">Total Purchase Order Value:</span>
            <span className="text-lg font-bold font-mono text-[#16A34A]">${totalPOTotal.toFixed(2)}</span>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Requisition Notes (Optional)</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              placeholder="Contract terms, expedited shipping reference, payment instructions..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272D37]">
            <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-white">
              Save & Transmit PO
            </button>
          </div>
        </form>
      </Modal>

      {/* PO Details Modal */}
      {selectedPO && (
        <Modal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          title={`Purchase Order: ${selectedPO.po_id}`}
          subtitle={`Status: ${selectedPO.status}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 bg-[#11151C] p-3 rounded border border-[#272D37]">
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Supplier</span>
                <span className="text-white font-semibold">
                  {suppliers.find((s) => s.supplier_id === selectedPO.supplier_id)?.supplier_name ||
                    selectedPO.supplier_id}
                </span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Order Date</span>
                <span className="text-white font-mono">{selectedPO.order_date}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Expected Delivery</span>
                <span className="text-white font-mono">{selectedPO.expected_delivery}</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-2">Itemized Breakdown</h4>
              <div className="border border-[#272D37] rounded bg-[#11151C] overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-[#0D1016] text-[#9CA3AF] border-b border-[#272D37]">
                    <tr>
                      <th className="px-3 py-2">Product Name</th>
                      <th className="px-3 py-2 text-right">Quantity</th>
                      <th className="px-3 py-2 text-right">Unit Price</th>
                      <th className="px-3 py-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#272D37]/50">
                    {db.getPurchaseOrderItems(selectedPO.po_id).map((item) => {
                      const prod = products.find((p) => p.product_id === item.product_id);
                      return (
                        <tr key={item.item_id}>
                          <td className="px-3 py-2 text-white font-medium">
                            {prod ? prod.product_name : item.product_id}
                          </td>
                          <td className="px-3 py-2 font-mono text-right text-white">{item.quantity}</td>
                          <td className="px-3 py-2 font-mono text-right text-[#9CA3AF]">
                            ${item.unit_price.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 font-mono text-right font-bold text-white">
                            ${item.subtotal.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedPO.notes && (
              <div className="bg-[#11151C] p-3 rounded border border-[#272D37]">
                <span className="text-[#9CA3AF] block text-[11px]">Audit Notes</span>
                <p className="text-white mt-0.5">{selectedPO.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-[#272D37]">
              <button onClick={() => setIsDetailsModalOpen(false)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

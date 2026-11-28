import React, { useState, useMemo } from 'react';
import {
  Truck,
  Plus,
  Search,
  Mail,
  Phone,
  MapPin,
  Edit2,
  Trash2,
  Eye,
  Package,
  ShoppingBag
} from 'lucide-react';
import { db } from '../../services/db';
import { Supplier } from '../../types/db';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface SuppliersViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({ onShowToast }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const [formData, setFormData] = useState({
    supplier_id: '',
    supplier_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [formError, setFormError] = useState('');

  const suppliers = db.getSuppliers();
  const products = db.getProducts();
  const purchaseOrders = db.getPurchaseOrders();

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      const q = searchQuery.toLowerCase();
      return (
        s.supplier_id.toLowerCase().includes(q) ||
        s.supplier_name.toLowerCase().includes(q) ||
        s.contact_person.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [suppliers, searchQuery]);

  const handleOpenAdd = () => {
    setFormData({
      supplier_id: `SUP-${Date.now().toString().slice(-4)}`,
      supplier_name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      notes: '',
    });
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.supplier_name.trim()) {
      setFormError('Supplier Name is required.');
      return;
    }
    if (!formData.email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const res = db.addSupplier({
      supplier_id: formData.supplier_id,
      supplier_name: formData.supplier_name,
      contact_person: formData.contact_person,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      notes: formData.notes,
      created_at: new Date().toISOString(),
    });

    if (!res.success) {
      setFormError(res.error || 'Failed to add supplier.');
      onShowToast('Database Error', res.error, 'error');
      return;
    }

    setIsAddModalOpen(false);
    onShowToast('Supplier Enrolled', `Vendor "${formData.supplier_name}" successfully recorded.`, 'success');
  };

  const handleOpenEdit = (s: Supplier) => {
    setSelectedSupplier(s);
    setFormData({
      supplier_id: s.supplier_id,
      supplier_name: s.supplier_name,
      contact_person: s.contact_person,
      email: s.email,
      phone: s.phone,
      address: s.address,
      notes: s.notes || '',
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier) return;
    setFormError('');

    const res = db.updateSupplier({
      ...selectedSupplier,
      supplier_name: formData.supplier_name,
      contact_person: formData.contact_person,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      notes: formData.notes,
    });

    if (!res.success) {
      setFormError(res.error || 'Failed to update supplier.');
      onShowToast('Update Failed', res.error, 'error');
      return;
    }

    setIsEditModalOpen(false);
    onShowToast('Supplier Updated', `Saved changes for ${formData.supplier_name}.`, 'success');
  };

  const handleConfirmDelete = () => {
    if (!selectedSupplier) return;
    const res = db.deleteSupplier(selectedSupplier.supplier_id);
    if (!res.success) {
      onShowToast('Referential Integrity Block', res.error, 'error');
    } else {
      onShowToast('Supplier Removed', `Purged supplier ${selectedSupplier.supplier_id}.`, 'success');
    }
    setSelectedSupplier(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Truck size={20} className="text-white" />
            Supplier Directory & Vendor Relations
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Maintain authorized vendor contacts, catalog allocations, and track open purchase requisitions.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn-white text-xs shrink-0">
          <Plus size={14} />
          Add Supplier
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-[#151922] p-4 rounded-xl border border-[#272D37] flex items-center justify-between text-xs">
        <div className="relative w-full max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendor name, contact person, or email..."
            className="w-full bg-[#11151C] border border-[#272D37] rounded-md py-1.5 pl-8 pr-3 text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white transition-colors"
          />
          <Search className="absolute left-2.5 top-2 text-[#9CA3AF]" size={13} />
        </div>
        <span className="text-[#9CA3AF] text-[11px] font-mono">
          {filteredSuppliers.length} suppliers registered
        </span>
      </div>

      {/* Suppliers Table */}
      <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">Supplier ID</th>
                <th className="px-4 py-3 font-semibold">Company Name</th>
                <th className="px-4 py-3 font-semibold">Contact Person</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Address</th>
                <th className="px-4 py-3 font-semibold text-center">Catalog Items</th>
                <th className="px-4 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {filteredSuppliers.map((s) => {
                const suppliedProducts = products.filter((p) => p.supplier_id === s.supplier_id);
                return (
                  <tr key={s.supplier_id} className="hover:bg-[#151922] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{s.supplier_id}</td>
                    <td className="px-4 py-3 font-medium text-white max-w-[200px] truncate">{s.supplier_name}</td>
                    <td className="px-4 py-3 text-white">{s.contact_person}</td>
                    <td className="px-4 py-3 text-[#9CA3AF] font-mono text-[11px]">{s.email}</td>
                    <td className="px-4 py-3 text-[#9CA3AF] font-mono text-[11px]">{s.phone}</td>
                    <td className="px-4 py-3 text-[#9CA3AF] max-w-[200px] truncate">{s.address}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-[#151922] border border-[#272D37] text-[10px] font-mono text-white font-semibold">
                        {suppliedProducts.length} items
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedSupplier(s);
                            setIsDetailsModalOpen(true);
                          }}
                          className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#272D37]"
                          title="View Dossier"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(s)}
                          className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#272D37]"
                          title="Edit Supplier"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSupplier(s);
                            setIsDeleteConfirmOpen(true);
                          }}
                          className="p-1 rounded text-red-500 hover:text-red-400 hover:bg-red-950/40"
                          title="Delete Supplier"
                        >
                          <Trash2 size={13} />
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

      {/* Add / Edit Supplier Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
        }}
        title={isAddModalOpen ? 'Enroll New Supplier' : 'Update Supplier Information'}
        subtitle="Manage master vendor entity attributes"
        maxWidth="md"
      >
        <form onSubmit={isAddModalOpen ? handleSaveAdd : handleSaveEdit} className="space-y-3.5 text-xs">
          {formError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded text-red-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Supplier ID (PK) *</label>
              <input
                type="text"
                disabled={isEditModalOpen}
                required
                value={formData.supplier_id}
                onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Company / Vendor Name *</label>
              <input
                type="text"
                required
                value={formData.supplier_name}
                onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Contact Person *</label>
              <input
                type="text"
                required
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Phone Number</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Physical Address</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272D37]">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setIsEditModalOpen(false);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-white">
              {isAddModalOpen ? 'Save Supplier' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Supplier Details Modal */}
      {selectedSupplier && (
        <Modal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          title={`Vendor Profile: ${selectedSupplier.supplier_name}`}
          subtitle={`ID: ${selectedSupplier.supplier_id}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="bg-[#11151C] p-3 rounded border border-[#272D37] space-y-1.5">
              <div className="flex items-center gap-2 text-white">
                <Mail size={13} className="text-[#9CA3AF]" />
                <span>{selectedSupplier.email}</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <Phone size={13} className="text-[#9CA3AF]" />
                <span>{selectedSupplier.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-[#9CA3AF]">
                <MapPin size={13} className="text-[#9CA3AF]" />
                <span>{selectedSupplier.address}</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-2">Catalog Products Supplied</h4>
              <div className="border border-[#272D37] rounded bg-[#11151C] max-h-36 overflow-y-auto">
                <div className="p-2 space-y-1">
                  {products.filter((p) => p.supplier_id === selectedSupplier.supplier_id).length === 0 ? (
                    <p className="text-[#9CA3AF]">No products assigned to this supplier.</p>
                  ) : (
                    products
                      .filter((p) => p.supplier_id === selectedSupplier.supplier_id)
                      .map((p) => (
                        <div
                          key={p.product_id}
                          className="flex items-center justify-between p-1.5 rounded bg-[#151922] text-[11px]"
                        >
                          <span className="text-white font-medium">{p.product_name}</span>
                          <span className="font-mono text-[#9CA3AF]">${p.unit_price.toFixed(2)}</span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#272D37]">
              <button onClick={() => setIsDetailsModalOpen(false)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Supplier Record"
        message={`Are you sure you want to delete "${selectedSupplier?.supplier_name}"? This operation will be rejected if existing products or purchase orders reference this supplier.`}
        confirmLabel="Delete Supplier"
        isDestructive={true}
      />
    </div>
  );
};

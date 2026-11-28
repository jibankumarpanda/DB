import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Download,
  Filter,
  Eye,
  Edit2,
  Trash2,
  Package,
  Layers,
  ArrowUpDown,
  History,
  TrendingUp,
  Boxes
} from 'lucide-react';
import { db } from '../../services/db';
import { Product, StockStatus } from '../../types/db';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface ProductsViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  initialSearchQuery?: string;
}

export const ProductsView: React.FC<ProductsViewProps> = ({ onShowToast, initialSearchQuery = '' }) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<keyof Product | 'stock'>('product_id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Synchronize global search when prop changes
  React.useEffect(() => {
    setSearchQuery(initialSearchQuery);
    setCurrentPage(1);
  }, [initialSearchQuery]);

  // Form states
  const [formData, setFormData] = useState({
    product_id: '',
    product_name: '',
    category: 'Electronics',
    description: '',
    unit_price: 0,
    initial_stock: 0,
    reorder_level: 10,
    supplier_id: '',
  });
  const [formError, setFormError] = useState('');

  const products = db.getProducts();
  const suppliers = db.getSuppliers();
  const categories = Array.from(new Set(products.map((p) => p.category)));

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const stock = db.getProductStock(p.product_id);
      const statusInfo = db.getStockStatus(p.product_id);

      const matchesSearch =
        p.product_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || statusInfo.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      let valA: any = a[sortField as keyof Product];
      let valB: any = b[sortField as keyof Product];

      if (sortField === 'stock') {
        valA = db.getProductStock(a.product_id);
        valB = db.getProductStock(b.product_id);
      }

      if (typeof valA === 'string') {
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });
  }, [filteredProducts, sortField, sortOrder]);

  const totalPages = Math.ceil(sortedProducts.length / pageSize) || 1;
  const paginatedProducts = sortedProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (field: keyof Product | 'stock') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      product_id: `PRD-${Date.now().toString().slice(-4)}`,
      product_name: '',
      category: categories[0] || 'Electronics',
      description: '',
      unit_price: 19.99,
      initial_stock: 25,
      reorder_level: 15,
      supplier_id: suppliers[0]?.supplier_id || '',
    });
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const res = db.addProduct(
      {
        product_id: formData.product_id,
        product_name: formData.product_name,
        category: formData.category,
        description: formData.description,
        unit_price: Number(formData.unit_price),
        reorder_level: Number(formData.reorder_level),
        supplier_id: formData.supplier_id,
      },
      Number(formData.initial_stock)
    );

    if (!res.success) {
      setFormError(res.error || 'Failed to add product');
      onShowToast('Database Error', res.error, 'error');
      return;
    }

    setIsAddModalOpen(false);
    onShowToast('Product Created', `Product "${formData.product_name}" saved with ${formData.initial_stock} initial units.`, 'success');
  };

  const handleOpenEdit = (p: Product) => {
    setSelectedProduct(p);
    setFormData({
      product_id: p.product_id,
      product_name: p.product_name,
      category: p.category,
      description: p.description,
      unit_price: p.unit_price,
      initial_stock: db.getProductStock(p.product_id),
      reorder_level: p.reorder_level,
      supplier_id: p.supplier_id,
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setFormError('');

    const res = db.updateProduct({
      ...selectedProduct,
      product_name: formData.product_name,
      category: formData.category,
      description: formData.description,
      unit_price: Number(formData.unit_price),
      reorder_level: Number(formData.reorder_level),
      supplier_id: formData.supplier_id,
    });

    if (!res.success) {
      setFormError(res.error || 'Failed to update product');
      onShowToast('Update Failed', res.error, 'error');
      return;
    }

    setIsEditModalOpen(false);
    onShowToast('Product Updated', `Changes to "${formData.product_name}" have been committed to the database.`, 'success');
  };

  const handleConfirmDelete = () => {
    if (!selectedProduct) return;
    const res = db.deleteProduct(selectedProduct.product_id);
    if (!res.success) {
      onShowToast('Referential Integrity Block', res.error, 'error');
    } else {
      onShowToast('Product Deleted', `Removed product ${selectedProduct.product_id} and purged inventory records.`, 'success');
    }
    setSelectedProduct(null);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Product ID', 'Product Name', 'Category', 'Unit Price', 'Current Stock', 'Reorder Level', 'Supplier ID', 'Status'];
    const rows = sortedProducts.map((p) => {
      const stock = db.getProductStock(p.product_id);
      const st = db.getStockStatus(p.product_id).label;
      return [
        `"${p.product_id}"`,
        `"${p.product_name.replace(/"/g, '""')}"`,
        `"${p.category}"`,
        p.unit_price.toFixed(2),
        stock,
        p.reorder_level,
        `"${p.supplier_id}"`,
        `"${st}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `products_catalog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Export Complete', 'Exported products catalog to CSV.', 'info');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Package size={20} className="text-white" />
            Product Catalog & Master Records
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Manage product identifiers, supplier associations, unit prices, and replenishment thresholds.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button onClick={handleExportCSV} className="btn-secondary text-xs">
            <Download size={13} />
            Export CSV
          </button>
          <button onClick={handleOpenAdd} className="btn-white text-xs">
            <Plus size={14} />
            Add Product
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#151922] p-4 rounded-xl border border-[#272D37] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by ID, product name, or category..."
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md py-1.5 pl-8 pr-3 text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-colors"
            />
            <Search className="absolute left-2.5 top-2 text-[#9CA3AF]" size={13} />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={13} className="text-[#9CA3AF]" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-white"
            >
              <option value="ALL">All Categories ({products.length})</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-white"
            >
              <option value="ALL">All Stock Statuses</option>
              <option value="HEALTHY">Healthy Stock</option>
              <option value="LOW">Low Stock</option>
              <option value="CRITICAL">Critical Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="text-[#9CA3AF] text-[11px] self-end md:self-auto font-mono">
          Showing {paginatedProducts.length} of {filteredProducts.length} products
        </div>
      </div>

      {/* Products Data Table */}
      <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37] select-none">
              <tr>
                <th onClick={() => handleSort('product_id')} className="px-4 py-3 font-semibold cursor-pointer hover:text-white">
                  <div className="flex items-center gap-1">
                    <span>Product ID</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th onClick={() => handleSort('product_name')} className="px-4 py-3 font-semibold cursor-pointer hover:text-white">
                  <div className="flex items-center gap-1">
                    <span>Product Name</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th onClick={() => handleSort('category')} className="px-4 py-3 font-semibold cursor-pointer hover:text-white">
                  <div className="flex items-center gap-1">
                    <span>Category</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th onClick={() => handleSort('unit_price')} className="px-4 py-3 font-semibold text-right cursor-pointer hover:text-white">
                  <div className="flex items-center justify-end gap-1">
                    <span>Unit Price</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th onClick={() => handleSort('stock')} className="px-4 py-3 font-semibold text-right cursor-pointer hover:text-white">
                  <div className="flex items-center justify-end gap-1">
                    <span>Current Stock</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th className="px-4 py-3 font-semibold text-right">Reorder Lvl</th>
                <th className="px-4 py-3 font-semibold">Supplier</th>
                <th className="px-4 py-3 font-semibold">Stock Status</th>
                <th className="px-4 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-[#9CA3AF]">
                    <Package size={32} className="mx-auto mb-2 text-gray-600" />
                    No products found matching your current filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => {
                  const stock = db.getProductStock(p.product_id);
                  const statusInfo = db.getStockStatus(p.product_id);
                  const supplier = suppliers.find((s) => s.supplier_id === p.supplier_id);

                  let badgeBg = 'bg-emerald-950 text-emerald-400 border-emerald-800/80';
                  if (statusInfo.status === 'LOW') badgeBg = 'bg-amber-950 text-amber-400 border-amber-800/80';
                  else if (statusInfo.status === 'CRITICAL') badgeBg = 'bg-red-950 text-red-400 border-red-800/80';
                  else if (statusInfo.status === 'OUT_OF_STOCK') badgeBg = 'bg-rose-950 text-rose-300 border-rose-900';

                  return (
                    <tr key={p.product_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{p.product_id}</td>
                      <td className="px-4 py-3 font-medium text-white max-w-[200px] truncate">{p.product_name}</td>
                      <td className="px-4 py-3 text-[#9CA3AF]">
                        <span className="px-2 py-0.5 rounded bg-[#151922] border border-[#272D37] text-[10px]">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-white font-semibold">
                        ${p.unit_price.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-white">
                        {stock.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">{p.reorder_level}</td>
                      <td className="px-4 py-3 text-[#9CA3AF] max-w-[150px] truncate">
                        {supplier ? supplier.supplier_name : p.supplier_id}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${badgeBg}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setIsDetailsModalOpen(true);
                            }}
                            className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#272D37] transition-colors"
                            title="View Details"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#272D37] transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setIsDeleteConfirmOpen(true);
                            }}
                            className="p-1 rounded text-red-500 hover:text-red-400 hover:bg-red-950/40 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-5 py-3.5 bg-[#0D1016] border-t border-[#272D37] flex items-center justify-between text-xs text-[#9CA3AF]">
          <div>
            Page <strong className="text-white">{currentPage}</strong> of <strong className="text-white">{totalPages}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded bg-[#151922] border border-[#272D37] disabled:opacity-40 disabled:cursor-not-allowed hover:text-white hover:bg-[#272D37] transition-colors font-medium"
            >
              Previous
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded bg-[#151922] border border-[#272D37] disabled:opacity-40 disabled:cursor-not-allowed hover:text-white hover:bg-[#272D37] transition-colors font-medium"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Register New Product" subtitle="Add product to catalog and initialize inventory balance">
        <form onSubmit={handleSaveAdd} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded text-red-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Product ID (Unique PK) *</label>
              <input
                type="text"
                required
                value={formData.product_id}
                onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Product Name *</label>
              <input
                type="text"
                required
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
                placeholder="e.g. Ergonomic Office Desk"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Supplier (FK) *</label>
              <select
                required
                value={formData.supplier_id}
                onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              >
                {suppliers.map((s) => (
                  <option key={s.supplier_id} value={s.supplier_id}>
                    {s.supplier_name} ({s.supplier_id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Unit Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Initial Stock *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.initial_stock}
                onChange={(e) => setFormData({ ...formData, initial_stock: parseInt(e.target.value) || 0 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Reorder Level *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.reorder_level}
                onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) || 0 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              placeholder="Technical specs, dimensions, material information..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272D37]">
            <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-white">
              Save Product
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Product Record" subtitle={`Updating metadata for ${selectedProduct?.product_id}`}>
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded text-red-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Product ID (Read-only)</label>
              <input
                type="text"
                disabled
                value={formData.product_id}
                className="w-full bg-[#11151C]/50 border border-[#272D37] rounded p-2 text-gray-500 font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Product Name *</label>
              <input
                type="text"
                required
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Supplier</label>
              <select
                value={formData.supplier_id}
                onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
              >
                {suppliers.map((s) => (
                  <option key={s.supplier_id} value={s.supplier_id}>
                    {s.supplier_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Unit Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-medium">Reorder Level *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.reorder_level}
                onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) || 0 })}
                className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white font-mono focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-medium">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#11151C] border border-[#272D37] rounded p-2 text-white focus:outline-none focus:border-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272D37]">
            <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-white">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Product Details Drawer/Modal */}
      {selectedProduct && (
        <Modal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          title={`Product Dossier: ${selectedProduct.product_name}`}
          subtitle={`Catalog ID: ${selectedProduct.product_id}`}
          maxWidth="2xl"
        >
          <div className="space-y-5 text-xs">
            {/* Quick Metrics */}
            <div className="grid grid-cols-4 gap-3 bg-[#11151C] p-3 rounded-lg border border-[#272D37]">
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Available Stock</span>
                <span className="text-base font-bold font-mono text-white">
                  {db.getProductStock(selectedProduct.product_id)}
                </span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Reorder Threshold</span>
                <span className="text-base font-bold font-mono text-white">{selectedProduct.reorder_level}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Unit Price</span>
                <span className="text-base font-bold font-mono text-[#16A34A]">${selectedProduct.unit_price.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block text-[11px]">Stock Status</span>
                <span className="text-xs font-bold text-white uppercase mt-0.5 block">
                  {db.getStockStatus(selectedProduct.product_id).label}
                </span>
              </div>
            </div>

            {/* Description & Supplier */}
            <div className="space-y-2">
              <h4 className="font-semibold text-white">Specifications</h4>
              <p className="text-[#9CA3AF] leading-relaxed bg-[#11151C] p-3 rounded border border-[#272D37]">
                {selectedProduct.description || 'No description provided.'}
              </p>
            </div>

            {/* Recent Product Transactions */}
            <div>
              <h4 className="font-semibold text-white mb-2 flex items-center gap-1.5">
                <History size={14} className="text-[#9CA3AF]" />
                Recent Transaction History
              </h4>
              <div className="max-h-40 overflow-y-auto border border-[#272D37] rounded bg-[#11151C]">
                {db.getTransactions().filter((t) => t.product_id === selectedProduct.product_id).length === 0 ? (
                  <p className="p-3 text-center text-[#9CA3AF]">No historical transactions recorded for this item.</p>
                ) : (
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-[#0D1016] text-[#9CA3AF] border-b border-[#272D37]">
                      <tr>
                        <th className="px-3 py-1.5">Type</th>
                        <th className="px-3 py-1.5 text-right">Qty</th>
                        <th className="px-3 py-1.5">Date</th>
                        <th className="px-3 py-1.5">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#272D37]/50">
                      {db
                        .getTransactions()
                        .filter((t) => t.product_id === selectedProduct.product_id)
                        .slice(0, 5)
                        .map((txn) => (
                          <tr key={txn.transaction_id}>
                            <td className="px-3 py-1.5 font-bold">{txn.transaction_type}</td>
                            <td className="px-3 py-1.5 font-mono text-right">{txn.quantity}</td>
                            <td className="px-3 py-1.5 text-[#9CA3AF]">{new Date(txn.transaction_date).toLocaleDateString()}</td>
                            <td className="px-3 py-1.5 text-[#9CA3AF] truncate max-w-[150px]">{txn.reason}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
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
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${selectedProduct?.product_name}" (${selectedProduct?.product_id})? This will fail if historical sales exist to preserve database integrity.`}
        confirmLabel="Delete Product"
        isDestructive={true}
      />
    </div>
  );
};

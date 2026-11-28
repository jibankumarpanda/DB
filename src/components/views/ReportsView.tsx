import React, { useState } from 'react';
import {
  FileBarChart,
  Download,
  Printer,
  Calendar,
  Filter,
  DollarSign,
  Package,
  TrendingUp,
  Boxes,
  ShoppingBag
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { db } from '../../services/db';

type ReportType = 'INVENTORY' | 'SALES' | 'DEMAND' | 'STOCK_HEALTH' | 'PURCHASE';

export const ReportsView: React.FC<{
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}> = ({ onShowToast }) => {
  const [reportType, setReportType] = useState<ReportType>('INVENTORY');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const products = db.getProducts();
  const sales = db.getSales();
  const transactions = db.getTransactions();
  const purchaseOrders = db.getPurchaseOrders();
  const forecasts = db.getForecasts();
  const suppliers = db.getSuppliers();

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const filteredProducts = products.filter(
    (p) => selectedCategory === 'ALL' || p.category === selectedCategory
  );

  // Print Report
  const handlePrint = () => {
    window.print();
  };

  // Export CSV
  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: string[][] = [];
    const dateStr = new Date().toISOString().split('T')[0];

    if (reportType === 'INVENTORY') {
      headers = ['Product ID', 'Product Name', 'Category', 'Current Stock', 'Reorder Level', 'Status'];
      rows = filteredProducts.map((p) => [
        `"${p.product_id}"`,
        `"${p.product_name}"`,
        `"${p.category}"`,
        String(db.getProductStock(p.product_id)),
        String(p.reorder_level),
        `"${db.getStockStatus(p.product_id).label}"`,
      ]);
    } else if (reportType === 'SALES') {
      headers = ['Sale ID', 'Product SKU', 'Quantity', 'Unit Price', 'Total Revenue', 'Date'];
      rows = sales.map((s) => [
        `"${s.sale_id}"`,
        `"${s.product_id}"`,
        String(s.quantity_sold),
        s.unit_price.toFixed(2),
        s.total_amount.toFixed(2),
        `"${s.sale_date}"`,
      ]);
    } else if (reportType === 'DEMAND') {
      headers = ['Product ID', 'Product Name', 'Historical Sales', 'Predicted 30D Demand', 'Daily Avg'];
      rows = filteredProducts.map((p) => {
        const pSales = sales.filter((s) => s.product_id === p.product_id).reduce((sum, s) => sum + s.quantity_sold, 0);
        const f = forecasts.find((fc) => fc.product_id === p.product_id);
        return [
          `"${p.product_id}"`,
          `"${p.product_name}"`,
          String(pSales),
          String(f ? f.predicted_demand : Math.ceil(p.reorder_level * 1.5)),
          String(f ? f.daily_average : (pSales / 30).toFixed(2)),
        ];
      });
    } else {
      headers = ['PO Number', 'Supplier', 'Order Date', 'Total Amount', 'Status'];
      rows = purchaseOrders.map((po) => [
        `"${po.po_id}"`,
        `"${po.supplier_id}"`,
        po.order_date,
        po.total_amount.toFixed(2),
        po.status,
      ]);
    }

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportType.toLowerCase()}_report_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Report Exported', `Generated ${reportType} CSV export.`, 'info');
  };

  return (
    <div className="space-y-6 pb-12 print:p-0">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37] print:hidden">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileBarChart size={20} className="text-white" />
            Executive Reports & Analytics Engine
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Aggregate transactional datasets, verify stock audit balances, and export compliance reports.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button onClick={handlePrint} className="btn-secondary text-xs">
            <Printer size={13} />
            Print Report
          </button>
          <button onClick={handleExportCSV} className="btn-white text-xs">
            <Download size={13} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Report Type Selector & Filters */}
      <div className="bg-[#151922] p-4 rounded-xl border border-[#272D37] flex flex-col md:flex-row items-center justify-between gap-4 text-xs print:hidden">
        <div className="flex items-center gap-1.5 bg-[#11151C] p-1 rounded-lg border border-[#272D37] overflow-x-auto w-full md:w-auto">
          {[
            { id: 'INVENTORY', label: 'Inventory Movement' },
            { id: 'SALES', label: 'Sales Performance' },
            { id: 'DEMAND', label: 'Demand Forecasts' },
            { id: 'STOCK_HEALTH', label: 'Stock Valuation' },
            { id: 'PURCHASE', label: 'Procurement & POs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setReportType(tab.id as ReportType)}
              className={`px-3 py-1.5 rounded-md font-semibold whitespace-nowrap transition-all ${
                reportType === tab.id ? 'bg-white text-black font-bold' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <Filter size={13} className="text-[#9CA3AF]" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-white"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* REPORT CONTENT: INVENTORY MOVEMENT */}
      {reportType === 'INVENTORY' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
              <span className="text-[#9CA3AF] text-xs">Total Stock On Hand</span>
              <div className="text-2xl font-bold text-white font-mono mt-1">
                {filteredProducts.reduce((sum, p) => sum + db.getProductStock(p.product_id), 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
              <span className="text-[#9CA3AF] text-xs">Replenishments (Inbound)</span>
              <div className="text-2xl font-bold text-[#16A34A] font-mono mt-1">
                {transactions
                  .filter((t) => t.transaction_type === 'STOCK_IN' || t.transaction_type === 'PO_RECEIPT')
                  .reduce((sum, t) => sum + Math.abs(t.quantity), 0)} units
              </div>
            </div>
            <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
              <span className="text-[#9CA3AF] text-xs">Dispatches / Sales</span>
              <div className="text-2xl font-bold text-[#DC2626] font-mono mt-1">
                {transactions
                  .filter((t) => t.transaction_type === 'STOCK_OUT' || t.transaction_type === 'SALE_DEDUCTION')
                  .reduce((sum, t) => sum + Math.abs(t.quantity), 0)} units
              </div>
            </div>
          </div>

          <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product Name</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold text-right">Available Stock</th>
                  <th className="px-4 py-3 font-semibold text-right">Reorder Level</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272D37]/50">
                {filteredProducts.map((p) => {
                  const stock = db.getProductStock(p.product_id);
                  const st = db.getStockStatus(p.product_id);
                  return (
                    <tr key={p.product_id} className="hover:bg-[#151922]">
                      <td className="px-4 py-3 font-medium text-white">{p.product_name}</td>
                      <td className="px-4 py-3 font-mono text-[#9CA3AF]">{p.product_id}</td>
                      <td className="px-4 py-3 text-[#9CA3AF]">{p.category}</td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-white text-sm">{stock}</td>
                      <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">{p.reorder_level}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border" style={{ color: st.color, borderColor: st.color }}>
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT CONTENT: SALES */}
      {reportType === 'SALES' && (
        <div className="space-y-6">
          <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl">
            <h3 className="text-sm font-bold text-white mb-4">Gross Revenue by Catalog Product</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={products.slice(0, 8).map((p) => {
                    const prodSales = sales.filter((s) => s.product_id === p.product_id);
                    const rev = prodSales.reduce((sum, s) => sum + s.total_amount, 0);
                    return { name: p.product_id, revenue: rev };
                  })}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#272D37" vertical={false} />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }} />
                  <Bar dataKey="revenue" name="Revenue ($)" fill="#16A34A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* REPORT CONTENT: DEMAND */}
      {reportType === 'DEMAND' && (
        <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">Product Name</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold text-right">Historical Sold Units</th>
                <th className="px-4 py-3 font-semibold text-right">Current Stock</th>
                <th className="px-4 py-3 font-semibold text-right">Forecast 30D Demand</th>
                <th className="px-4 py-3 font-semibold text-right">Projected Deficit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {filteredProducts.map((p) => {
                const stock = db.getProductStock(p.product_id);
                const pSales = sales.filter((s) => s.product_id === p.product_id).reduce((sum, s) => sum + s.quantity_sold, 0);
                const f = forecasts.find((fc) => fc.product_id === p.product_id);
                const predicted = f ? f.predicted_demand : Math.ceil(p.reorder_level * 1.5);
                const deficit = Math.max(0, predicted - stock);

                return (
                  <tr key={p.product_id} className="hover:bg-[#151922]">
                    <td className="px-4 py-3 font-medium text-white">{p.product_name}</td>
                    <td className="px-4 py-3 font-mono text-[#9CA3AF]">{p.product_id}</td>
                    <td className="px-4 py-3 font-mono text-right text-blue-400 font-semibold">{pSales}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-white">{stock}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-[#16A34A]">{predicted}</td>
                    <td className={`px-4 py-3 font-mono text-right font-bold ${deficit > 0 ? 'text-[#DC2626]' : 'text-gray-500'}`}>
                      {deficit > 0 ? `-${deficit}` : 'Surplus'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* REPORT CONTENT: STOCK VALUATION */}
      {reportType === 'STOCK_HEALTH' && (
        <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">Product Name</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold text-right">Unit Price</th>
                <th className="px-4 py-3 font-semibold text-right">In Stock</th>
                <th className="px-4 py-3 font-semibold text-right">Inventory Valuation Basis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {filteredProducts.map((p) => {
                const stock = db.getProductStock(p.product_id);
                const val = stock * p.unit_price;
                return (
                  <tr key={p.product_id} className="hover:bg-[#151922]">
                    <td className="px-4 py-3 font-medium text-white">{p.product_name}</td>
                    <td className="px-4 py-3 text-[#9CA3AF]">{p.category}</td>
                    <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">${p.unit_price.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-white">{stock}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-[#16A34A] text-sm">
                      ${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* REPORT CONTENT: PURCHASE ORDERS */}
      {reportType === 'PURCHASE' && (
        <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">PO Number</th>
                <th className="px-4 py-3 font-semibold">Supplier</th>
                <th className="px-4 py-3 font-semibold">Order Date</th>
                <th className="px-4 py-3 font-semibold text-right">Total Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {purchaseOrders.map((po) => {
                const supp = suppliers.find((s) => s.supplier_id === po.supplier_id);
                return (
                  <tr key={po.po_id} className="hover:bg-[#151922]">
                    <td className="px-4 py-3 font-mono font-bold text-white">{po.po_id}</td>
                    <td className="px-4 py-3 text-white">{supp ? supp.supplier_name : po.supplier_id}</td>
                    <td className="px-4 py-3 text-[#9CA3AF]">{po.order_date}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-white">
                      ${po.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#151922] border border-[#272D37] text-white">
                        {po.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

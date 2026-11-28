import React, { useState } from 'react';
import {
  Package,
  Boxes,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ShoppingBag,
  LineChart as LineChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LineChart as RechartsLine,
  Line,
} from 'recharts';
import { db } from '../../services/db';
import { ViewType } from '../layout/Sidebar';

interface DashboardViewProps {
  onNavigate: (view: ViewType) => void;
  onOpenSaleModal?: () => void;
  onOpenStockModal?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenSaleModal, onOpenStockModal }) => {
  const [salesTimeframe, setSalesTimeframe] = useState<'7D' | '30D' | '12M'>('30D');

  const products = db.getProducts();
  const inventory = db.getInventory();
  const sales = db.getSales();
  const transactions = db.getTransactions();
  const purchaseOrders = db.getPurchaseOrders();
  const forecasts = db.getForecasts();

  // Metrics calculation
  const totalProducts = products.length;
  const totalStockUnits = inventory.reduce((sum, i) => sum + i.current_stock, 0);
  const totalInventoryValue = products.reduce((sum, p) => {
    const stock = db.getProductStock(p.product_id);
    return sum + stock * p.unit_price;
  }, 0);
  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.total_amount, 0);

  // Status breakdown
  let healthyCount = 0;
  let lowStockCount = 0;
  let criticalCount = 0;
  let outOfStockCount = 0;

  products.forEach((p) => {
    const status = db.getStockStatus(p.product_id);
    if (status.status === 'HEALTHY') healthyCount++;
    else if (status.status === 'LOW') lowStockCount++;
    else if (status.status === 'CRITICAL') criticalCount++;
    else if (status.status === 'OUT_OF_STOCK') outOfStockCount++;
  });

  const pendingPOs = purchaseOrders.filter((po) => po.status === 'Pending' || po.status === 'Draft').length;
  const totalForecastedUnits = forecasts.reduce((sum, f) => sum + f.predicted_demand, 0);

  // Category distribution
  const categoryMap: Record<string, number> = {};
  products.forEach((p) => {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));
  const CATEGORY_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

  // Inventory Health Donut
  const stockDistributionData = [
    { name: 'Healthy Stock', value: healthyCount, color: '#16A34A' },
    { name: 'Low Stock', value: lowStockCount, color: '#F59E0B' },
    { name: 'Critical / Out', value: criticalCount + outOfStockCount, color: '#DC2626' },
  ];

  // Sales Trend Data
  const generateSalesTrend = () => {
    const days = salesTimeframe === '7D' ? 7 : salesTimeframe === '30D' ? 30 : 12;
    const result = [];
    
    if (salesTimeframe === '12M') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      for (let i = 0; i < 12; i++) {
        const monthSales = sales.filter((s) => new Date(s.sale_date).getMonth() === i);
        const revenue = monthSales.reduce((sum, s) => sum + s.total_amount, 0);
        const units = monthSales.reduce((sum, s) => sum + s.quantity_sold, 0);
        result.push({ name: months[i], revenue, units });
      }
      return result;
    }

    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const daySales = sales.filter((s) => s.sale_date.startsWith(dateStr));
      const revenue = daySales.reduce((sum, s) => sum + s.total_amount, 0);
      const units = daySales.reduce((sum, s) => sum + s.quantity_sold, 0);
      result.push({
        name: d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
        revenue,
        units,
      });
    }
    return result;
  };
  const salesTrendData = generateSalesTrend();

  // Demand Forecast Comparison
  const forecastComparisonData = products.slice(0, 6).map((p) => {
    const stock = db.getProductStock(p.product_id);
    const productSales = sales.filter((s) => s.product_id === p.product_id);
    const histUnits = productSales.reduce((sum, s) => sum + s.quantity_sold, 0);
    const forecast = forecasts.find((f) => f.product_id === p.product_id);
    const predicted = forecast ? forecast.predicted_demand : Math.ceil(p.reorder_level * 1.5);

    return {
      name: p.product_id,
      historical: histUnits,
      forecast: predicted,
      stock,
    };
  });

  // Movement by Transaction Type
  const movementCounts = {
    STOCK_IN: 0,
    STOCK_OUT: 0,
    RETURN: 0,
    MANUAL_ADJUSTMENT: 0,
  };
  transactions.forEach((t) => {
    if (t.transaction_type === 'STOCK_IN' || t.transaction_type === 'PO_RECEIPT') {
      movementCounts.STOCK_IN += Math.abs(t.quantity);
    } else if (t.transaction_type === 'STOCK_OUT' || t.transaction_type === 'SALE_DEDUCTION') {
      movementCounts.STOCK_OUT += Math.abs(t.quantity);
    } else if (t.transaction_type === 'RETURN') {
      movementCounts.RETURN += Math.abs(t.quantity);
    } else if (t.transaction_type === 'MANUAL_ADJUSTMENT') {
      movementCounts.MANUAL_ADJUSTMENT += Math.abs(t.quantity);
    }
  });

  const movementData = [
    { name: 'Stock In', units: movementCounts.STOCK_IN, fill: '#16A34A' },
    { name: 'Stock Out', units: movementCounts.STOCK_OUT, fill: '#DC2626' },
    { name: 'Returns', units: movementCounts.RETURN, fill: '#3B82F6' },
    { name: 'Adjustments', units: movementCounts.MANUAL_ADJUSTMENT, fill: '#F59E0B' },
  ];

  // Critical Low Stock Products list
  const criticalProducts = products
    .filter((p) => {
      const st = db.getStockStatus(p.product_id);
      return st.status === 'CRITICAL' || st.status === 'OUT_OF_STOCK';
    })
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Enterprise Inventory & Demand Intelligence
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Real-time DBMS transaction telemetry, mathematical moving-average forecasting, and automated reorder alerts.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {onOpenStockModal && (
            <button onClick={onOpenStockModal} className="btn-green text-xs">
              <Boxes size={14} />
              Stock Operations
            </button>
          )}
          {onOpenSaleModal && (
            <button onClick={onOpenSaleModal} className="btn-white text-xs">
              <TrendingUp size={14} />
              Record Sale
            </button>
          )}
        </div>
      </div>

      {/* 8 Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Total Products</span>
            <Package size={15} className="text-gray-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">{totalProducts}</div>
          <div className="text-[11px] text-[#9CA3AF] mt-1">Across 6 active categories</div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Total Stock Units</span>
            <Boxes size={15} className="text-[#16A34A]" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">{totalStockUnits.toLocaleString()}</div>
          <div className="text-[11px] text-[#16A34A] mt-1 flex items-center gap-1">
            <ArrowUpRight size={12} /> Active warehouse units
          </div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Inventory Valuation</span>
            <DollarSign size={15} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            ${totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-[#9CA3AF] mt-1">Current cost basis</div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Total Sales Revenue</span>
            <TrendingUp size={15} className="text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            ${totalSalesRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-blue-400 mt-1 flex items-center gap-1">
            <ArrowUpRight size={12} /> {sales.length} logged invoices
          </div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Low Stock Items</span>
            <AlertTriangle size={15} className="text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2 font-mono">{lowStockCount}</div>
          <div className="text-[11px] text-[#9CA3AF] mt-1">Approaching threshold</div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Critical / Out of Stock</span>
            <AlertTriangle size={15} className="text-[#DC2626]" />
          </div>
          <div className="text-2xl font-bold text-[#DC2626] mt-2 font-mono">{criticalCount + outOfStockCount}</div>
          <div className="text-[11px] text-red-400 mt-1 flex items-center gap-1">
            <ArrowDownRight size={12} /> {outOfStockCount} depleted to zero
          </div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Pending Purchase Orders</span>
            <ShoppingBag size={15} className="text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">{pendingPOs}</div>
          <div className="text-[11px] text-[#9CA3AF] mt-1">Awaiting fulfillment</div>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-lg">
          <div className="flex items-center justify-between text-[#9CA3AF] text-xs">
            <span>Forecasted Demand</span>
            <LineChartIcon size={15} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">{totalForecastedUnits.toLocaleString()}</div>
          <div className="text-[11px] text-[#9CA3AF] mt-1">Expected 30-day units</div>
        </div>
      </div>

      {/* Primary Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Line Chart (Span 2) */}
        <div className="lg:col-span-2 bg-[#151922] border border-[#272D37] p-5 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">Historical Sales Trend</h3>
              <p className="text-[11px] text-[#9CA3AF]">Gross revenue over selected operating period</p>
            </div>
            <div className="flex items-center gap-1 bg-[#11151C] p-1 rounded-md border border-[#272D37] text-xs">
              {(['7D', '30D', '12M'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setSalesTimeframe(tf)}
                  className={`px-2.5 py-1 rounded font-medium transition-all ${
                    salesTimeframe === tf ? 'bg-white text-black font-semibold' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#272D37" vertical={false} />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }}
                  itemStyle={{ color: '#FFFFFF', fontSize: '12px' }}
                  labelStyle={{ color: '#9CA3AF', fontSize: '11px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#16A34A" strokeWidth={2} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stock Distribution Donut */}
        <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">Inventory Stock Health</h3>
            <p className="text-[11px] text-[#9CA3AF]">Status segmentation of catalog products</p>
          </div>

          <div className="h-48 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stockDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }}
                  itemStyle={{ color: '#FFFFFF', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs pt-2 border-t border-[#272D37]">
            {stockDistributionData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#9CA3AF]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-mono font-bold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Row: Demand Forecast vs Movement vs Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Demand Forecast Comparison */}
        <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">Historical vs Forecast Demand</h3>
              <p className="text-[11px] text-[#9CA3AF]">Past sales velocity vs 30-day projection</p>
            </div>
            <button
              onClick={() => onNavigate('forecasting')}
              className="text-xs text-[#9CA3AF] hover:text-white flex items-center gap-0.5"
            >
              All <ChevronRight size={14} />
            </button>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#272D37" vertical={false} />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }}
                  itemStyle={{ color: '#FFFFFF', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#9CA3AF' }} />
                <Bar dataKey="historical" name="Past Units" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="forecast" name="Forecast Units" fill="#16A34A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Movement */}
        <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">Inventory Movements</h3>
              <p className="text-[11px] text-[#9CA3AF]">Aggregate volume by movement type</p>
            </div>
            <button
              onClick={() => onNavigate('inventory')}
              className="text-xs text-[#9CA3AF] hover:text-white flex items-center gap-0.5"
            >
              Ledger <ChevronRight size={14} />
            </button>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={movementData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#272D37" horizontal={false} />
                <XAxis type="number" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} width={80} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }}
                  itemStyle={{ color: '#FFFFFF', fontSize: '11px' }}
                />
                <Bar dataKey="units" name="Units" radius={[0, 4, 4, 0]}>
                  {movementData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share */}
        <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">Catalog by Category</h3>
            <p className="text-[11px] text-[#9CA3AF]">Product distribution across departments</p>
          </div>

          <div className="h-44 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={65} dataKey="value">
                  {categoryData.map((_, index) => (
                    <Cell key={`cat-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }}
                  itemStyle={{ color: '#FFFFFF', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-[#272D37]">
            {categoryData.map((cat, idx) => (
              <div key={cat.name} className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                />
                <span className="text-[#9CA3AF] truncate">{cat.name}:</span>
                <span className="font-mono text-white font-semibold">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Activity Ledger & Low Stock Action Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions Table (Span 2) */}
        <div className="lg:col-span-2 bg-[#151922] border border-[#272D37] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#272D37] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">Recent Database Transactions</h3>
              <p className="text-[11px] text-[#9CA3AF]">Live transactional audit log of inventory state changes</p>
            </div>
            <button
              onClick={() => onNavigate('inventory')}
              className="text-xs text-[#9CA3AF] hover:text-white flex items-center gap-0.5"
            >
              Full Ledger <ChevronRight size={14} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs bg-[#11151C]">
              <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Txn ID</th>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold text-right">Units</th>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272D37]/60">
                {transactions.slice(0, 6).map((txn) => {
                  const product = products.find((p) => p.product_id === txn.product_id);
                  const isPositive = txn.quantity > 0;
                  return (
                    <tr key={txn.transaction_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-2.5 font-mono text-[11px] text-white font-medium">
                        {txn.transaction_id}
                      </td>
                      <td className="px-4 py-2.5 text-white truncate max-w-[180px]">
                        {product ? product.product_name : txn.product_id}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            txn.transaction_type.includes('IN') || txn.transaction_type === 'RETURN' || txn.transaction_type === 'PO_RECEIPT'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                              : 'bg-red-950 text-red-400 border border-red-800/60'
                          }`}
                        >
                          {txn.transaction_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-2.5 font-mono text-right font-bold ${
                          isPositive ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {isPositive ? `+${txn.quantity}` : txn.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-[#9CA3AF] text-[11px]">
                        {new Date(txn.transaction_date).toLocaleDateString()} {new Date(txn.transaction_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-4 py-2.5 text-[#9CA3AF] text-[11px]">{txn.user || 'System'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Priority Alerts Callout */}
        <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-[#DC2626]" />
                <h3 className="text-sm font-bold text-white tracking-wide">Critical Restock Alerts</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-950 text-red-400 font-bold border border-red-800/80">
                Action Required
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] mb-3">
              Products that have breached reorder thresholds and require replenishment orders.
            </p>

            <div className="space-y-2.5">
              {criticalProducts.length === 0 ? (
                <div className="text-xs text-[#16A34A] p-4 bg-emerald-950/40 rounded-lg border border-emerald-900/60 text-center">
                  All inventory items are currently above their reorder thresholds.
                </div>
              ) : (
                criticalProducts.map((p) => {
                  const stock = db.getProductStock(p.product_id);
                  const isDepleted = stock === 0;
                  return (
                    <div
                      key={p.product_id}
                      className="p-3 bg-[#11151C] rounded-lg border border-[#272D37] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-white text-xs truncate max-w-[160px]">{p.product_name}</div>
                        <div className="text-[11px] text-[#9CA3AF] mt-0.5">
                          ID: <span className="font-mono">{p.product_id}</span> • Reorder: {p.reorder_level}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                            isDepleted
                              ? 'bg-red-950 text-red-400 border border-red-800/80'
                              : 'bg-amber-950 text-amber-400 border border-amber-800/80'
                          }`}
                        >
                          {isDepleted ? '0 OUT' : `${stock} Left`}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#272D37]">
            <button
              onClick={() => onNavigate('reorder')}
              className="w-full btn-white text-xs justify-center py-2"
            >
              <RotateCcw size={13} />
              Review Reorder Recommendations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

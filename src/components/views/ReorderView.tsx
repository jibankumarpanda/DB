import React, { useState } from 'react';
import {
  RefreshCw,
  AlertTriangle,
  ShoppingBag,
  LineChart,
  CheckCircle,
  Eye,
  Filter,
  ArrowRight
} from 'lucide-react';
import { db } from '../../services/db';
import { ViewType } from '../layout/Sidebar';

interface ReorderViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  onNavigateToPOWithProduct: (productId: string, suggestedQuantity: number, supplierId: string) => void;
  onNavigateToForecast: (productId: string) => void;
}

export const ReorderView: React.FC<ReorderViewProps> = ({
  onShowToast,
  onNavigateToPOWithProduct,
  onNavigateToForecast,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const recommendations = db.getReorderRecommendations();

  const filteredRecs = recommendations.filter((r) => {
    if (priorityFilter === 'ALL') return true;
    return r.priority === priorityFilter;
  });

  const criticalCount = recommendations.filter((r) => r.priority === 'CRITICAL').length;
  const highCount = recommendations.filter((r) => r.priority === 'HIGH').length;
  const mediumCount = recommendations.filter((r) => r.priority === 'MEDIUM').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <RefreshCw size={20} className="text-[#16A34A]" />
            Low Stock Alerts & Reorder Guidance
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Real-time replenishment algorithm analyzing inventory deficits, supplier lead periods, and projected demand velocity.
          </p>
        </div>
      </div>

      {/* Priority Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
        <div className="bg-[#151922] border border-red-950/80 p-4 rounded-xl">
          <div className="flex items-center justify-between text-red-400 font-semibold">
            <span>Critical Deficit</span>
            <AlertTriangle size={15} />
          </div>
          <div className="text-2xl font-bold text-[#DC2626] font-mono mt-2">{criticalCount}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Stock depleted to zero or ≤ 25% of reorder level</p>
        </div>

        <div className="bg-[#151922] border border-amber-950/80 p-4 rounded-xl">
          <div className="flex items-center justify-between text-amber-400 font-semibold">
            <span>High Priority</span>
            <AlertTriangle size={15} />
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono mt-2">{highCount}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Current stock has fallen below reorder threshold</p>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-xl">
          <div className="flex items-center justify-between text-blue-400 font-semibold">
            <span>Medium Priority</span>
            <RefreshCw size={15} />
          </div>
          <div className="text-2xl font-bold text-blue-400 font-mono mt-2">{mediumCount}</div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Projected 30-day demand approaches available stock</p>
        </div>

        <div className="bg-[#151922] border border-[#272D37] p-4 rounded-xl">
          <div className="flex items-center justify-between text-[#16A34A] font-semibold">
            <span>Healthy / Stable</span>
            <CheckCircle size={15} />
          </div>
          <div className="text-2xl font-bold text-[#16A34A] font-mono mt-2">
            {db.getProducts().length - (criticalCount + highCount + mediumCount)}
          </div>
          <p className="text-[11px] text-[#9CA3AF] mt-1">Stock well above reorder threshold safety margin</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#151922] p-4 rounded-xl border border-[#272D37] flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Filter size={13} className="text-[#9CA3AF]" />
          <span className="text-[#9CA3AF]">Filter by Criticality:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#11151C] border border-[#272D37] rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-white"
          >
            <option value="ALL">All Reorder Priorities ({recommendations.length})</option>
            <option value="CRITICAL">Critical Only ({criticalCount})</option>
            <option value="HIGH">High Priority ({highCount})</option>
            <option value="MEDIUM">Medium Priority ({mediumCount})</option>
          </select>
        </div>
        <div className="text-[#9CA3AF] text-[11px] font-mono">
          Algorithm: Target = 2 × Reorder Level + (Daily Demand × Lead Time)
        </div>
      </div>

      {/* Reorder Recommendations Table */}
      <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Product Name</th>
                <th className="px-4 py-3 font-semibold">Product ID</th>
                <th className="px-4 py-3 font-semibold text-right">Current Stock</th>
                <th className="px-4 py-3 font-semibold text-right">Reorder Level</th>
                <th className="px-4 py-3 font-semibold text-right">30D Forecast</th>
                <th className="px-4 py-3 font-semibold text-right">Recommended Order</th>
                <th className="px-4 py-3 font-semibold">Supplier</th>
                <th className="px-4 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {filteredRecs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-[#9CA3AF]">
                    <CheckCircle size={32} className="mx-auto mb-2 text-[#16A34A]" />
                    No products require reordering under the selected priority filter.
                  </td>
                </tr>
              ) : (
                filteredRecs.map((rec) => {
                  let priorityBadge = 'bg-emerald-950 text-emerald-400 border-emerald-800/80';
                  if (rec.priority === 'MEDIUM') priorityBadge = 'bg-blue-950 text-blue-400 border-blue-800/80';
                  else if (rec.priority === 'HIGH') priorityBadge = 'bg-amber-950 text-amber-400 border-amber-800/80';
                  else if (rec.priority === 'CRITICAL') priorityBadge = 'bg-red-950 text-red-400 border-red-800/80';

                  return (
                    <tr key={rec.product_id} className="hover:bg-[#151922] transition-colors">
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${priorityBadge}`}>
                          {rec.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-white max-w-[200px] truncate">{rec.product_name}</td>
                      <td className="px-4 py-3 font-mono font-bold text-[#9CA3AF] text-[11px]">{rec.product_id}</td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-white text-sm">
                        {rec.current_stock}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">{rec.reorder_level}</td>
                      <td className="px-4 py-3 font-mono text-right text-blue-400 font-semibold">
                        {rec.forecasted_demand}
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-[#16A34A] text-base">
                        +{rec.recommended_quantity}
                      </td>
                      <td className="px-4 py-3 text-[#9CA3AF] max-w-[150px] truncate">{rec.supplier_name}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() =>
                              onNavigateToPOWithProduct(
                                rec.product_id,
                                rec.recommended_quantity,
                                rec.supplier_id
                              )
                            }
                            className="btn-white text-[11px] py-1 px-2.5"
                            title="Generate Purchase Order"
                          >
                            <ShoppingBag size={12} />
                            Create PO
                          </button>
                          <button
                            onClick={() => onNavigateToForecast(rec.product_id)}
                            className="p-1 rounded bg-[#151922] border border-[#272D37] text-gray-400 hover:text-white"
                            title="View Demand Forecast"
                          >
                            <LineChart size={13} />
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
      </div>
    </div>
  );
};

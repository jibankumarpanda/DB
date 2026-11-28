import React, { useState } from 'react';
import {
  LineChart as LineChartIcon,
  Play,
  TrendingUp,
  AlertTriangle,
  History,
  CheckCircle,
  HelpCircle,
  BarChart2,
  Calendar,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { db } from '../../services/db';
import { ForecastPeriod, Forecast } from '../../types/db';

interface ForecastingViewProps {
  onShowToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  selectedProductIdProp?: string;
}

export const ForecastingView: React.FC<ForecastingViewProps> = ({ onShowToast, selectedProductIdProp }) => {
  const products = db.getProducts();
  const sales = db.getSales();
  const forecasts = db.getForecasts();

  const [selectedProductId, setSelectedProductId] = useState<string>(
    selectedProductIdProp || products[0]?.product_id || ''
  );
  const [selectedPeriod, setSelectedPeriod] = useState<ForecastPeriod>('30_DAYS');
  const [lookbackDays, setLookbackDays] = useState<number>(30);
  const [errorMessage, setErrorMessage] = useState('');

  const currentProduct = products.find((p) => p.product_id === selectedProductId) || products[0];

  // Latest generated forecast for current product
  const latestForecast = forecasts.find(
    (f) => f.product_id === selectedProductId && f.forecast_period === selectedPeriod
  ) || forecasts.find((f) => f.product_id === selectedProductId);

  const handleGenerateForecast = () => {
    setErrorMessage('');
    const res = db.generateForecast(selectedProductId, selectedPeriod, lookbackDays);

    if (!res.success) {
      setErrorMessage(res.error || 'Failed to generate forecast.');
      onShowToast('Insufficient Data', res.error, 'warning');
      return;
    }

    onShowToast(
      'Forecast Computed',
      `Calculated ${res.forecast?.predicted_demand} units projected demand for ${currentProduct?.product_name}.`,
      'success'
    );
  };

  // Generate visualization dataset (Historical actual sales + Future projected days)
  const chartData = React.useMemo(() => {
    if (!selectedProductId) return [];

    const result = [];
    const today = new Date();

    // 1. Historical Days (Past 14 days)
    for (let i = 14; i >= 1; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const daySales = sales
        .filter((s) => s.product_id === selectedProductId && s.sale_date.startsWith(dateStr))
        .reduce((sum, s) => sum + s.quantity_sold, 0);

      result.push({
        day: d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
        type: 'Historical',
        actualSales: daySales,
        projectedDemand: null,
      });
    }

    // 2. Future Projected Days
    const dailyAvg = latestForecast ? latestForecast.daily_average : 1.2;
    const futureDays = selectedPeriod === '7_DAYS' ? 7 : 14; // Chart up to 14 future points for clarity

    for (let i = 0; i <= futureDays; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      result.push({
        day: d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }) + ' (F)',
        type: 'Forecast',
        actualSales: i === 0 ? null : null,
        projectedDemand: parseFloat((dailyAvg * (1 + 0.05 * Math.sin(i))).toFixed(1)),
      });
    }

    return result;
  }, [selectedProductId, sales, latestForecast, selectedPeriod]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <LineChartIcon size={20} className="text-[#16A34A]" />
            Demand Forecasting & Predictive Intelligence
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Data-driven moving average mathematical models utilizing historical sales records to project inventory requirements.
          </p>
        </div>
      </div>

      {/* Model Controls Bar */}
      <div className="bg-[#151922] p-5 rounded-xl border border-[#272D37] text-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[#9CA3AF] mb-1 font-semibold">Target Product *</label>
            <select
              value={selectedProductId}
              onChange={(e) => {
                setSelectedProductId(e.target.value);
                setErrorMessage('');
              }}
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md p-2 text-white focus:outline-none focus:border-white"
            >
              {products.map((p) => (
                <option key={p.product_id} value={p.product_id}>
                  {p.product_name} ({p.product_id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-semibold">Forecast Horizon</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as ForecastPeriod)}
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md p-2 text-white focus:outline-none focus:border-white"
            >
              <option value="7_DAYS">Next 7 Days</option>
              <option value="30_DAYS">Next 30 Days (Standard Month)</option>
              <option value="90_DAYS">Next 90 Days (Quarterly)</option>
              <option value="6_MONTHS">Next 6 Months (Semi-Annual)</option>
            </select>
          </div>

          <div>
            <label className="block text-[#9CA3AF] mb-1 font-semibold">Historical Sales Window</label>
            <select
              value={lookbackDays}
              onChange={(e) => setLookbackDays(parseInt(e.target.value))}
              className="w-full bg-[#11151C] border border-[#272D37] rounded-md p-2 text-white focus:outline-none focus:border-white"
            >
              <option value={14}>Past 14 Days Sample</option>
              <option value={30}>Past 30 Days Sample (Recommended)</option>
              <option value={60}>Past 60 Days Sample</option>
              <option value={90}>Past 90 Days Sample</option>
            </select>
          </div>

          <div>
            <button
              onClick={handleGenerateForecast}
              className="w-full btn-white justify-center py-2 text-xs"
            >
              <Play size={13} className="fill-current" />
              Generate Forecast
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-950/80 border border-red-800 rounded-lg text-red-300 flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Forecast Output Metrics */}
      {latestForecast ? (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
            <span className="text-[#9CA3AF] text-[11px] block">Expected Demand</span>
            <span className="text-xl font-bold font-mono text-[#16A34A] mt-1 block">
              {latestForecast.predicted_demand} units
            </span>
            <span className="text-[10px] text-gray-500">{latestForecast.forecast_period.replace('_', ' ')}</span>
          </div>

          <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
            <span className="text-[#9CA3AF] text-[11px] block">Daily Velocity</span>
            <span className="text-xl font-bold font-mono text-white mt-1 block">
              {latestForecast.daily_average.toFixed(2)}
            </span>
            <span className="text-[10px] text-gray-500">Units / day</span>
          </div>

          <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
            <span className="text-[#9CA3AF] text-[11px] block">Historical Sales</span>
            <span className="text-xl font-bold font-mono text-blue-400 mt-1 block">
              {latestForecast.historical_sales_sum} units
            </span>
            <span className="text-[10px] text-gray-500">{latestForecast.historical_period}</span>
          </div>

          <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
            <span className="text-[#9CA3AF] text-[11px] block">Current Stock</span>
            <span className="text-xl font-bold font-mono text-white mt-1 block">
              {latestForecast.current_stock}
            </span>
            <span className="text-[10px] text-gray-500">Available on hand</span>
          </div>

          <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
            <span className="text-[#9CA3AF] text-[11px] block">Projected Shortage</span>
            <span
              className={`text-xl font-bold font-mono mt-1 block ${
                latestForecast.stock_shortage > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
              }`}
            >
              {latestForecast.stock_shortage} units
            </span>
            <span className="text-[10px] text-gray-500">
              {latestForecast.stock_shortage > 0 ? 'Deficit expected' : 'Stock surplus'}
            </span>
          </div>

          <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
            <span className="text-[#9CA3AF] text-[11px] block">Model Confidence</span>
            <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">
              {latestForecast.confidence_score}%
            </span>
            <span className="text-[10px] text-gray-500">Statistical consistency</span>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-[#151922] rounded-lg border border-[#272D37] text-xs text-[#9CA3AF]">
          Click "Generate Forecast" to execute the moving-average demand estimator for the selected product.
        </div>
      )}

      {/* Visual Forecast Chart */}
      <div className="bg-[#151922] border border-[#272D37] p-5 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">Historical Sales vs Predicted Demand Curve</h3>
            <p className="text-[11px] text-[#9CA3AF]">
              Juxtaposition of actual daily transactional sales (blue) and projected forward demand trajectory (green)
            </p>
          </div>
          <span className="text-[11px] text-[#9CA3AF] font-mono">
            Target: <strong className="text-white">{currentProduct?.product_name}</strong>
          </span>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#272D37" vertical={false} />
              <XAxis dataKey="day" stroke="#9CA3AF" fontSize={10} tickLine={false} />
              <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#11151C', borderColor: '#272D37', borderRadius: '8px' }}
                itemStyle={{ color: '#FFFFFF', fontSize: '11px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#9CA3AF' }} />
              <Bar dataKey="actualSales" name="Actual Daily Sales" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Line
                type="monotone"
                dataKey="projectedDemand"
                name="Projected Demand Trend"
                stroke="#16A34A"
                strokeWidth={2.5}
                dot={{ fill: '#16A34A', r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Forecast History Table */}
      <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
        <div className="px-5 py-4 border-b border-[#272D37] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={16} className="text-[#9CA3AF]" />
            <h3 className="text-sm font-bold text-white tracking-wide">Historical Forecasts Audit Log</h3>
          </div>
          <span className="text-[11px] text-[#9CA3AF]">{forecasts.length} stored projections</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1016] text-[#9CA3AF] uppercase text-[10px] tracking-wider border-b border-[#272D37]">
              <tr>
                <th className="px-4 py-3 font-semibold">Forecast ID</th>
                <th className="px-4 py-3 font-semibold">Product Name</th>
                <th className="px-4 py-3 font-semibold">Period</th>
                <th className="px-4 py-3 font-semibold text-right">Predicted Demand</th>
                <th className="px-4 py-3 font-semibold text-right">Daily Avg</th>
                <th className="px-4 py-3 font-semibold text-right">Confidence</th>
                <th className="px-4 py-3 font-semibold">Generated Timestamp</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272D37]/50">
              {forecasts.map((f) => {
                const prod = products.find((p) => p.product_id === f.product_id);
                return (
                  <tr key={f.forecast_id} className="hover:bg-[#151922] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-white text-[11px]">{f.forecast_id}</td>
                    <td className="px-4 py-3 text-white font-medium max-w-[200px] truncate">
                      {prod ? prod.product_name : f.product_id}
                    </td>
                    <td className="px-4 py-3 text-[#9CA3AF]">
                      <span className="px-2 py-0.5 rounded bg-[#151922] border border-[#272D37] text-[10px]">
                        {f.forecast_period.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-white text-sm">
                      {f.predicted_demand} units
                    </td>
                    <td className="px-4 py-3 font-mono text-right text-[#9CA3AF]">{f.daily_average.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-emerald-400">
                      {f.confidence_score}%
                    </td>
                    <td className="px-4 py-3 text-[#9CA3AF] text-[11px]">
                      {new Date(f.generated_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/80 text-[10px] font-bold">
                        ACTIVE
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

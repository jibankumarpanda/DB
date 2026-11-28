import React, { useState, useMemo } from 'react';
import {
  Database,
  Table as TableIcon,
  Key,
  Link,
  Layers,
  Search,
  CheckCircle,
  FileCode,
  ArrowRight,
  Shield,
  Activity
} from 'lucide-react';
import { db } from '../../services/db';

export const DatabaseExplorerView: React.FC = () => {
  const tableSchemas = db.getTableSchemas();
  const [selectedTable, setSelectedTable] = useState<string>('products');
  const [dataSearchQuery, setDataSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'erd' | 'schema' | 'live_data'>('erd');

  const stats = db.getDatabaseStats();
  const activeSchema = tableSchemas.find((t) => t.tableName === selectedTable) || tableSchemas[0];

  // Retrieve raw rows for live viewer
  const rawData = useMemo(() => {
    switch (selectedTable) {
      case 'products':
        return db.getProducts();
      case 'suppliers':
        return db.getSuppliers();
      case 'inventory':
        return db.getInventory();
      case 'sales':
        return db.getSales();
      case 'inventory_transactions':
        return db.getTransactions();
      case 'forecasts':
        return db.getForecasts();
      case 'purchase_orders':
        return db.getPurchaseOrders();
      case 'purchase_order_items':
        return db.getPurchaseOrderItems();
      default:
        return [];
    }
  }, [selectedTable]);

  const filteredData = useMemo(() => {
    if (!dataSearchQuery.trim()) return rawData;
    const q = dataSearchQuery.toLowerCase();
    return rawData.filter((row: any) =>
      Object.values(row).some((val) => String(val).toLowerCase().includes(q))
    );
  }, [rawData, dataSearchQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151922] p-5 rounded-xl border border-[#272D37]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Database size={20} className="text-[#16A34A]" />
            Relational Database Architecture & Schema Explorer
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Academic DBMS verification suite: interactive Entity-Relationship Diagram (ERD), table schemas, and live SQL-like record browser.
          </p>
        </div>
      </div>

      {/* Database Statistics Panel */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
        <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
          <span className="text-[#9CA3AF] text-[11px] block">Relational Tables</span>
          <span className="text-xl font-bold font-mono text-white mt-1 block">8 Normalized</span>
          <span className="text-[10px] text-emerald-400">3NF Compliance</span>
        </div>
        <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
          <span className="text-[#9CA3AF] text-[11px] block">Total Database Tuples</span>
          <span className="text-xl font-bold font-mono text-white mt-1 block">{stats.totalRecords}</span>
          <span className="text-[10px] text-[#9CA3AF]">Across all tables</span>
        </div>
        <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
          <span className="text-[#9CA3AF] text-[11px] block">Foreign Key Constraints</span>
          <span className="text-xl font-bold font-mono text-blue-400 mt-1 block">8 References</span>
          <span className="text-[10px] text-[#9CA3AF]">Referential Integrity Active</span>
        </div>
        <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
          <span className="text-[#9CA3AF] text-[11px] block">Stock Invariants</span>
          <span className="text-xl font-bold font-mono text-[#16A34A] mt-1 block">Enforced</span>
          <span className="text-[10px] text-[#9CA3AF]">Non-negative stock &ge; 0</span>
        </div>
        <div className="bg-[#151922] border border-[#272D37] p-3.5 rounded-lg">
          <span className="text-[#9CA3AF] text-[11px] block">Transaction Isolation</span>
          <span className="text-xl font-bold font-mono text-purple-400 mt-1 block">ACID Compliant</span>
          <span className="text-[10px] text-[#9CA3AF]">Atomic Multi-entity updates</span>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-1.5 bg-[#151922] p-1.5 rounded-xl border border-[#272D37] text-xs">
        <button
          onClick={() => setActiveTab('erd')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
            activeTab === 'erd' ? 'bg-white text-black font-bold' : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Layers size={13} />
          Entity-Relationship Diagram (ERD)
        </button>
        <button
          onClick={() => setActiveTab('schema')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
            activeTab === 'schema' ? 'bg-white text-black font-bold' : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Key size={13} />
          Table Schema & Data Dictionary
        </button>
        <button
          onClick={() => setActiveTab('live_data')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
            activeTab === 'live_data' ? 'bg-white text-black font-bold' : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <TableIcon size={13} />
          Live Table Record Browser ({rawData.length})
        </button>
      </div>

      {/* TAB 1: ERD VISUALIZER */}
      {activeTab === 'erd' && (
        <div className="space-y-6">
          <div className="bg-[#151922] border border-[#272D37] p-6 rounded-xl">
            <h3 className="text-base font-bold text-white mb-2">Relational Entity Map</h3>
            <p className="text-xs text-[#9CA3AF] mb-6">
              Primary and Foreign Key relationships enforcing database integrity across all transactional entities.
            </p>

            {/* Visual ERD Grid Diagram */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
              {/* Suppliers */}
              <div className="bg-[#11151C] border-2 border-blue-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-blue-400">
                  <span>suppliers</span>
                  <span className="text-[10px] text-gray-500">PK: supplier_id</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> supplier_id (PK)
                  </div>
                  <div>supplier_name</div>
                  <div>contact_person</div>
                  <div>email</div>
                  <div>phone</div>
                  <div>address</div>
                </div>
              </div>

              {/* Products */}
              <div className="bg-[#11151C] border-2 border-emerald-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-emerald-400">
                  <span>products</span>
                  <span className="text-[10px] text-gray-500">PK: product_id</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> product_id (PK)
                  </div>
                  <div>product_name</div>
                  <div>category</div>
                  <div>unit_price</div>
                  <div>reorder_level</div>
                  <div className="text-blue-400 flex items-center gap-1">
                    <Link size={10} /> supplier_id (FK)
                  </div>
                </div>
              </div>

              {/* Inventory */}
              <div className="bg-[#11151C] border-2 border-purple-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-purple-400">
                  <span>inventory</span>
                  <span className="text-[10px] text-gray-500">1:1 Balance</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> inventory_id (PK)
                  </div>
                  <div className="text-emerald-400 flex items-center gap-1">
                    <Link size={10} /> product_id (FK, UK)
                  </div>
                  <div className="text-white font-bold">current_stock</div>
                  <div>last_updated</div>
                </div>
              </div>

              {/* Sales */}
              <div className="bg-[#11151C] border-2 border-amber-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-amber-400">
                  <span>sales</span>
                  <span className="text-[10px] text-gray-500">1:N Sales</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> sale_id (PK)
                  </div>
                  <div className="text-emerald-400 flex items-center gap-1">
                    <Link size={10} /> product_id (FK)
                  </div>
                  <div>quantity_sold</div>
                  <div>unit_price</div>
                  <div>total_amount</div>
                  <div>sale_date</div>
                </div>
              </div>

              {/* Inventory Transactions */}
              <div className="bg-[#11151C] border-2 border-cyan-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-cyan-400">
                  <span>inventory_transactions</span>
                  <span className="text-[10px] text-gray-500">Audit Ledger</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> transaction_id (PK)
                  </div>
                  <div className="text-emerald-400 flex items-center gap-1">
                    <Link size={10} /> product_id (FK)
                  </div>
                  <div>transaction_type</div>
                  <div>quantity</div>
                  <div>reason</div>
                  <div>transaction_date</div>
                </div>
              </div>

              {/* Forecasts */}
              <div className="bg-[#11151C] border-2 border-teal-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-teal-400">
                  <span>forecasts</span>
                  <span className="text-[10px] text-gray-500">Predictive</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> forecast_id (PK)
                  </div>
                  <div className="text-emerald-400 flex items-center gap-1">
                    <Link size={10} /> product_id (FK)
                  </div>
                  <div>forecast_period</div>
                  <div>predicted_demand</div>
                  <div>generated_at</div>
                </div>
              </div>

              {/* Purchase Orders */}
              <div className="bg-[#11151C] border-2 border-rose-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-rose-400">
                  <span>purchase_orders</span>
                  <span className="text-[10px] text-gray-500">Procurement</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> po_id (PK)
                  </div>
                  <div className="text-blue-400 flex items-center gap-1">
                    <Link size={10} /> supplier_id (FK)
                  </div>
                  <div>order_date</div>
                  <div>expected_delivery</div>
                  <div>status</div>
                  <div>total_amount</div>
                </div>
              </div>

              {/* Purchase Order Items */}
              <div className="bg-[#11151C] border-2 border-indigo-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#272D37] font-bold text-indigo-400">
                  <span>purchase_order_items</span>
                  <span className="text-[10px] text-gray-500">Order Details</span>
                </div>
                <div className="pt-2 text-[11px] space-y-1 text-[#9CA3AF]">
                  <div className="text-white font-semibold flex items-center gap-1">
                    <Key size={10} className="text-amber-400" /> item_id (PK)
                  </div>
                  <div className="text-rose-400 flex items-center gap-1">
                    <Link size={10} /> po_id (FK)
                  </div>
                  <div className="text-emerald-400 flex items-center gap-1">
                    <Link size={10} /> product_id (FK)
                  </div>
                  <div>quantity</div>
                  <div>unit_price</div>
                  <div>subtotal</div>
                </div>
              </div>
            </div>

            {/* Foreign Key Cardinality Relationships Summary */}
            <div className="mt-6 pt-5 border-t border-[#272D37] text-xs text-[#9CA3AF]">
              <div className="font-semibold text-white mb-2">Relational Foreign Key Mapping:</div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  <code>products.supplier_id &rarr; suppliers.supplier_id</code> (Many-to-One)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <code>inventory.product_id &rarr; products.product_id</code> (One-to-One)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <code>sales.product_id &rarr; products.product_id</code> (Many-to-One)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <code>inventory_transactions.product_id &rarr; products.product_id</code> (Many-to-One)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                  <code>purchase_orders.supplier_id &rarr; suppliers.supplier_id</code> (Many-to-One)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                  <code>purchase_order_items.po_id &rarr; purchase_orders.po_id</code> (Many-to-One)
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCHEMA & DATA DICTIONARY */}
      {activeTab === 'schema' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {tableSchemas.map((t) => (
              <button
                key={t.tableName}
                onClick={() => setSelectedTable(t.tableName)}
                className={`px-3 py-1.5 rounded-md font-mono transition-all ${
                  selectedTable === t.tableName
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#151922] text-[#9CA3AF] border border-[#272D37] hover:text-white'
                }`}
              >
                {t.tableName}
              </button>
            ))}
          </div>

          <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
            <div className="p-4 bg-[#0D1016] border-b border-[#272D37]">
              <h3 className="font-mono font-bold text-white text-sm">Table: {activeSchema.tableName}</h3>
              <p className="text-xs text-[#9CA3AF] mt-0.5">{activeSchema.description}</p>
            </div>

            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#151922] text-[#9CA3AF] text-[10px] uppercase tracking-wider border-b border-[#272D37]">
                <tr>
                  <th className="px-4 py-3">Column Name</th>
                  <th className="px-4 py-3">Data Type</th>
                  <th className="px-4 py-3 text-center">PK</th>
                  <th className="px-4 py-3 text-center">FK</th>
                  <th className="px-4 py-3">Nullable</th>
                  <th className="px-4 py-3">Default Value</th>
                  <th className="px-4 py-3">Foreign Key Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272D37]/50">
                {activeSchema.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-[#151922]">
                    <td className="px-4 py-2.5 font-bold text-white">{col.name}</td>
                    <td className="px-4 py-2.5 text-blue-400">{col.type}</td>
                    <td className="px-4 py-2.5 text-center">
                      {col.isPK ? (
                        <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-400 text-[10px] font-bold border border-amber-800">
                          YES
                        </span>
                      ) : (
                        <span className="text-gray-600">-</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {col.isFK ? (
                        <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-400 text-[10px] font-bold border border-blue-800">
                          YES
                        </span>
                      ) : (
                        <span className="text-gray-600">-</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-[#9CA3AF]">{col.nullable ? 'NULL' : 'NOT NULL'}</td>
                    <td className="px-4 py-2.5 text-[#9CA3AF]">{col.defaultValue}</td>
                    <td className="px-4 py-2.5 text-emerald-400">{col.fkTarget || 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE RECORD BROWSER */}
      {activeTab === 'live_data' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#151922] p-3 rounded-xl border border-[#272D37] text-xs">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-[#9CA3AF]">Select Table:</span>
              <select
                value={selectedTable}
                onChange={(e) => {
                  setSelectedTable(e.target.value);
                  setDataSearchQuery('');
                }}
                className="bg-[#11151C] border border-[#272D37] rounded-md px-3 py-1.5 text-white font-mono focus:outline-none focus:border-white"
              >
                {tableSchemas.map((t) => (
                  <option key={t.tableName} value={t.tableName}>
                    {t.tableName}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={dataSearchQuery}
                onChange={(e) => setDataSearchQuery(e.target.value)}
                placeholder="Query table records..."
                className="w-full bg-[#11151C] border border-[#272D37] rounded-md py-1.5 pl-8 pr-3 text-white placeholder-[#9CA3AF] focus:outline-none focus:border-white"
              />
              <Search className="absolute left-2.5 top-2 text-[#9CA3AF]" size={13} />
            </div>
          </div>

          <div className="bg-[#11151C] border border-[#272D37] rounded-xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0D1016] text-[#9CA3AF] text-[10px] uppercase tracking-wider border-b border-[#272D37] sticky top-0 z-10">
                  <tr>
                    {activeSchema.columns.map((c) => (
                      <th key={c.name} className="px-4 py-3 whitespace-nowrap">
                        {c.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#272D37]/50">
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={activeSchema.columns.length} className="px-4 py-8 text-center text-[#9CA3AF]">
                        No rows found in {selectedTable}.
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((row: any, idx: number) => (
                      <tr key={idx} className="hover:bg-[#151922] transition-colors">
                        {activeSchema.columns.map((c) => (
                          <td key={c.name} className="px-4 py-2.5 whitespace-nowrap text-[#9CA3AF]">
                            {typeof row[c.name] === 'object'
                              ? JSON.stringify(row[c.name])
                              : String(row[c.name] ?? 'NULL')}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-2.5 bg-[#0D1016] border-t border-[#272D37] text-[11px] text-[#9CA3AF] flex items-center justify-between font-mono">
              <span>Table: {selectedTable}</span>
              <span>
                {filteredData.length} of {rawData.length} tuples returned
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export type StockStatus = 'HEALTHY' | 'LOW' | 'CRITICAL' | 'OUT_OF_STOCK';

export interface Product {
  product_id: string; // PK
  product_name: string;
  category: string;
  description: string;
  unit_price: number;
  reorder_level: number;
  supplier_id: string; // FK -> suppliers.supplier_id
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  supplier_id: string; // PK
  supplier_name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  notes?: string;
  created_at: string;
}

export interface Inventory {
  inventory_id: string; // PK
  product_id: string; // FK, UNIQUE -> products.product_id
  current_stock: number;
  last_updated: string;
}

export interface Sale {
  sale_id: string; // PK
  product_id: string; // FK -> products.product_id
  quantity_sold: number;
  unit_price: number;
  total_amount: number;
  sale_date: string;
}

export type TransactionType = 
  | 'STOCK_IN' 
  | 'STOCK_OUT' 
  | 'RETURN' 
  | 'MANUAL_ADJUSTMENT' 
  | 'SALE_DEDUCTION' 
  | 'PO_RECEIPT';

export interface InventoryTransaction {
  transaction_id: string; // PK
  product_id: string; // FK -> products.product_id
  transaction_type: TransactionType;
  quantity: number;
  transaction_date: string;
  reason: string;
  notes?: string;
  user?: string;
}

export type ForecastPeriod = '7_DAYS' | '30_DAYS' | '90_DAYS' | '6_MONTHS';

export interface Forecast {
  forecast_id: string; // PK
  product_id: string; // FK -> products.product_id
  forecast_period: ForecastPeriod;
  historical_period: string;
  predicted_demand: number;
  daily_average: number;
  historical_sales_sum: number;
  current_stock: number;
  stock_shortage: number;
  confidence_score: number;
  generated_at: string;
}

export type POStatus = 'Draft' | 'Pending' | 'Approved' | 'Ordered' | 'Received' | 'Cancelled';

export interface PurchaseOrder {
  po_id: string; // PK
  supplier_id: string; // FK -> suppliers.supplier_id
  order_date: string;
  expected_delivery: string;
  status: POStatus;
  total_amount: number;
  notes?: string;
}

export interface PurchaseOrderItem {
  item_id: string; // PK
  po_id: string; // FK -> purchase_orders.po_id
  product_id: string; // FK -> products.product_id
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface ReorderRecommendation {
  product_id: string;
  product_name: string;
  category: string;
  current_stock: number;
  reorder_level: number;
  forecasted_demand: number;
  recommended_quantity: number;
  supplier_id: string;
  supplier_name: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'NORMAL';
  status: 'PENDING_REVIEW' | 'REVIEWED' | 'ORDERED' | 'IGNORED';
  lead_time_days: number;
}

export interface AppSettings {
  currency: string;
  dateFormat: string;
  defaultForecastPeriod: ForecastPeriod;
  defaultLeadTimeDays: number;
  safetyStockFactor: number;
  lowStockThresholdFactor: number;
  theme: 'dark';
  notificationsEnabled: boolean;
}

export interface DatabaseStats {
  totalTables: number;
  totalRecords: number;
  totalProducts: number;
  totalTransactions: number;
  totalSuppliers: number;
  totalSales: number;
  totalPurchaseOrders: number;
  totalForecasts: number;
}

export interface ColumnSchema {
  name: string;
  type: string;
  isPK: boolean;
  isFK: boolean;
  fkTarget?: string;
  nullable: boolean;
  defaultValue: string;
}

export interface TableSchema {
  tableName: string;
  description: string;
  columns: ColumnSchema[];
}

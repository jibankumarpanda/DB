import {
  Product,
  Supplier,
  Inventory,
  Sale,
  InventoryTransaction,
  Forecast,
  PurchaseOrder,
  PurchaseOrderItem,
  AppSettings,
  StockStatus,
  ReorderRecommendation,
  ForecastPeriod,
  TableSchema,
  DatabaseStats,
  POStatus,
  TransactionType,
} from '../types/db';
import {
  initialProducts,
  initialSuppliers,
  initialInventory,
  initialSales,
  initialTransactions,
  initialPurchaseOrders,
  initialPurchaseOrderItems,
  initialForecasts,
  initialSettings,
} from './seedData';

const STORAGE_KEY = 'INVENTORY_FORECASTING_DB_V1.1';

// Reactive subscriber system for real-time DBMS UI synchronization
type Listener = () => void;

class DatabaseService {
  private products: Product[] = [];
  private suppliers: Supplier[] = [];
  private inventory: Inventory[] = [];
  private sales: Sale[] = [];
  private transactions: InventoryTransaction[] = [];
  private forecasts: Forecast[] = [];
  private purchaseOrders: PurchaseOrder[] = [];
  private purchaseOrderItems: PurchaseOrderItem[] = [];
  private settings: AppSettings = initialSettings;
  private listeners: Set<Listener> = new Set();

  constructor() {
    this.loadState();
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.saveState();
    this.listeners.forEach((listener) => listener());
  }

  // shortcut: LocalStorage has a 5MB ceiling; upgrade to IndexedDB or PostgreSQL/Supabase when record counts exceed 10,000.
  private saveState() {
    try {
      const payload = {
        products: this.products,
        suppliers: this.suppliers,
        inventory: this.inventory,
        sales: this.sales,
        transactions: this.transactions,
        forecasts: this.forecasts,
        purchaseOrders: this.purchaseOrders,
        purchaseOrderItems: this.purchaseOrderItems,
        settings: this.settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.error('Failed to persist database state:', err);
    }
  }

  private loadState() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        this.products = parsed.products || initialProducts;
        this.suppliers = parsed.suppliers || initialSuppliers;
        this.inventory = parsed.inventory || initialInventory;
        this.sales = parsed.sales || initialSales;
        this.transactions = parsed.transactions || initialTransactions;
        this.forecasts = parsed.forecasts || initialForecasts;
        this.purchaseOrders = parsed.purchaseOrders || initialPurchaseOrders;
        this.purchaseOrderItems = parsed.purchaseOrderItems || initialPurchaseOrderItems;
        this.settings = parsed.settings || initialSettings;
        return;
      }
    } catch (err) {
      console.warn('Error reading stored state, loading initial seed data:', err);
    }
    this.resetToDefault();
  }

  public resetToDefault() {
    this.products = [...initialProducts];
    this.suppliers = [...initialSuppliers];
    this.inventory = [...initialInventory];
    this.sales = [...initialSales];
    this.transactions = [...initialTransactions];
    this.forecasts = [...initialForecasts];
    this.purchaseOrders = [...initialPurchaseOrders];
    this.purchaseOrderItems = [...initialPurchaseOrderItems];
    this.settings = { ...initialSettings };
    this.notify();
  }

  // ==========================================
  // SCHEMA & DATABASE EXPLORER METADATA
  // ==========================================
  public getTableSchemas(): TableSchema[] {
    return [
      {
        tableName: 'products',
        description: 'Catalog master table storing item specifications, pricing, and category mappings.',
        columns: [
          { name: 'product_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'product_name', type: 'VARCHAR(255)', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'category', type: 'VARCHAR(100)', isPK: false, isFK: false, nullable: false, defaultValue: 'General' },
          { name: 'description', type: 'TEXT', isPK: false, isFK: false, nullable: true, defaultValue: 'NULL' },
          { name: 'unit_price', type: 'DECIMAL(10,2)', isPK: false, isFK: false, nullable: false, defaultValue: '0.00' },
          { name: 'reorder_level', type: 'INT', isPK: false, isFK: false, nullable: false, defaultValue: '10' },
          { name: 'supplier_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'suppliers(supplier_id)', nullable: false, defaultValue: 'None' },
          { name: 'created_at', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
        ],
      },
      {
        tableName: 'suppliers',
        description: 'Vendor directory storing corporate entities, contact channels, and addresses.',
        columns: [
          { name: 'supplier_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'supplier_name', type: 'VARCHAR(255)', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'contact_person', type: 'VARCHAR(150)', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'email', type: 'VARCHAR(150)', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'phone', type: 'VARCHAR(50)', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'address', type: 'TEXT', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'created_at', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
        ],
      },
      {
        tableName: 'inventory',
        description: 'Current real-time stock balances per product (1:1 with products).',
        columns: [
          { name: 'inventory_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'product_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'products(product_id)', nullable: false, defaultValue: 'None' },
          { name: 'current_stock', type: 'INT', isPK: false, isFK: false, nullable: false, defaultValue: '0' },
          { name: 'last_updated', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
        ],
      },
      {
        tableName: 'sales',
        description: 'Outbound sales transactions and billing records.',
        columns: [
          { name: 'sale_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'product_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'products(product_id)', nullable: false, defaultValue: 'None' },
          { name: 'quantity_sold', type: 'INT', isPK: false, isFK: false, nullable: false, defaultValue: '1' },
          { name: 'unit_price', type: 'DECIMAL(10,2)', isPK: false, isFK: false, nullable: false, defaultValue: '0.00' },
          { name: 'total_amount', type: 'DECIMAL(10,2)', isPK: false, isFK: false, nullable: false, defaultValue: '0.00' },
          { name: 'sale_date', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
        ],
      },
      {
        tableName: 'inventory_transactions',
        description: 'Immutable ledger of all stock adjustments, replenishments, returns, and sales deductions.',
        columns: [
          { name: 'transaction_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'product_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'products(product_id)', nullable: false, defaultValue: 'None' },
          { name: 'transaction_type', type: 'ENUM', isPK: false, isFK: false, nullable: false, defaultValue: 'STOCK_IN' },
          { name: 'quantity', type: 'INT', isPK: false, isFK: false, nullable: false, defaultValue: '0' },
          { name: 'transaction_date', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
          { name: 'reason', type: 'VARCHAR(255)', isPK: false, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'notes', type: 'TEXT', isPK: false, isFK: false, nullable: true, defaultValue: 'NULL' },
        ],
      },
      {
        tableName: 'forecasts',
        description: 'Analytical demand predictions calculated from moving-average historical velocities.',
        columns: [
          { name: 'forecast_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'product_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'products(product_id)', nullable: false, defaultValue: 'None' },
          { name: 'forecast_period', type: 'VARCHAR(20)', isPK: false, isFK: false, nullable: false, defaultValue: '30_DAYS' },
          { name: 'historical_period', type: 'VARCHAR(50)', isPK: false, isFK: false, nullable: false, defaultValue: 'Last 30 Days' },
          { name: 'predicted_demand', type: 'INT', isPK: false, isFK: false, nullable: false, defaultValue: '0' },
          { name: 'generated_at', type: 'TIMESTAMP', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_TIMESTAMP' },
        ],
      },
      {
        tableName: 'purchase_orders',
        description: 'Procurement orders issued to suppliers for inventory restocking.',
        columns: [
          { name: 'po_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'supplier_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'suppliers(supplier_id)', nullable: false, defaultValue: 'None' },
          { name: 'order_date', type: 'DATE', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_DATE' },
          { name: 'expected_delivery', type: 'DATE', isPK: false, isFK: false, nullable: false, defaultValue: 'CURRENT_DATE + 7' },
          { name: 'status', type: 'ENUM', isPK: false, isFK: false, nullable: false, defaultValue: 'Draft' },
          { name: 'total_amount', type: 'DECIMAL(10,2)', isPK: false, isFK: false, nullable: false, defaultValue: '0.00' },
        ],
      },
      {
        tableName: 'purchase_order_items',
        description: 'Line item records detailing products, requested quantities, and costs for a purchase order.',
        columns: [
          { name: 'item_id', type: 'VARCHAR(32)', isPK: true, isFK: false, nullable: false, defaultValue: 'None' },
          { name: 'po_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'purchase_orders(po_id)', nullable: false, defaultValue: 'None' },
          { name: 'product_id', type: 'VARCHAR(32)', isPK: false, isFK: true, fkTarget: 'products(product_id)', nullable: false, defaultValue: 'None' },
          { name: 'quantity', type: 'INT', isPK: false, isFK: false, nullable: false, defaultValue: '1' },
          { name: 'unit_price', type: 'DECIMAL(10,2)', isPK: false, isFK: false, nullable: false, defaultValue: '0.00' },
          { name: 'subtotal', type: 'DECIMAL(10,2)', isPK: false, isFK: false, nullable: false, defaultValue: '0.00' },
        ],
      },
    ];
  }

  public getDatabaseStats(): DatabaseStats {
    return {
      totalTables: 8,
      totalRecords:
        this.products.length +
        this.suppliers.length +
        this.inventory.length +
        this.sales.length +
        this.transactions.length +
        this.forecasts.length +
        this.purchaseOrders.length +
        this.purchaseOrderItems.length,
      totalProducts: this.products.length,
      totalTransactions: this.transactions.length,
      totalSuppliers: this.suppliers.length,
      totalSales: this.sales.length,
      totalPurchaseOrders: this.purchaseOrders.length,
      totalForecasts: this.forecasts.length,
    };
  }

  // ==========================================
  // GETTERS
  // ==========================================
  public getProducts(): Product[] {
    return [...this.products];
  }

  public getSuppliers(): Supplier[] {
    return [...this.suppliers];
  }

  public getInventory(): Inventory[] {
    return [...this.inventory];
  }

  public getSales(): Sale[] {
    return [...this.sales];
  }

  public getTransactions(): InventoryTransaction[] {
    return [...this.transactions].sort(
      (a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime()
    );
  }

  public getForecasts(): Forecast[] {
    return [...this.forecasts].sort(
      (a, b) => new Date(b.generated_at).getTime() - new Date(a.generated_at).getTime()
    );
  }

  public getPurchaseOrders(): PurchaseOrder[] {
    return [...this.purchaseOrders].sort(
      (a, b) => new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    );
  }

  public getPurchaseOrderItems(poId?: string): PurchaseOrderItem[] {
    if (poId) {
      return this.purchaseOrderItems.filter((i) => i.po_id === poId);
    }
    return [...this.purchaseOrderItems];
  }

  public getSettings(): AppSettings {
    return { ...this.settings };
  }

  public updateSettings(newSettings: Partial<AppSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    this.notify();
  }

  // Stock helpers
  public getProductStock(productId: string): number {
    const inv = this.inventory.find((i) => i.product_id === productId);
    return inv ? inv.current_stock : 0;
  }

  public getStockStatus(productId: string): { status: StockStatus; label: string; color: string } {
    const product = this.products.find((p) => p.product_id === productId);
    const stock = this.getProductStock(productId);
    const reorder = product ? product.reorder_level : 10;

    if (stock === 0) {
      return { status: 'OUT_OF_STOCK', label: 'Out of Stock', color: '#991B1B' }; // Dark Red
    }
    if (stock <= reorder) {
      return { status: 'CRITICAL', label: 'Critical Low', color: '#DC2626' }; // Red
    }
    if (stock <= reorder * this.settings.lowStockThresholdFactor) {
      return { status: 'LOW', label: 'Low Stock', color: '#F59E0B' }; // Amber/Yellow
    }
    return { status: 'HEALTHY', label: 'Healthy', color: '#16A34A' }; // Green
  }

  // ==========================================
  // PRODUCT MANAGEMENT (CRUD & INTEGRITY)
  // ==========================================
  public addProduct(
    productData: Omit<Product, 'created_at' | 'updated_at'>,
    initialStock: number
  ): { success: boolean; error?: string } {
    const trimmedId = productData.product_id.trim();
    if (!trimmedId) return { success: false, error: 'Product ID is required.' };
    if (!productData.product_name.trim()) return { success: false, error: 'Product name is required.' };
    if (productData.unit_price < 0) return { success: false, error: 'Unit price cannot be negative.' };
    if (initialStock < 0) return { success: false, error: 'Initial stock cannot be negative.' };
    if (productData.reorder_level < 0) return { success: false, error: 'Reorder level cannot be negative.' };

    // Check unique ID
    if (this.products.some((p) => p.product_id.toLowerCase() === trimmedId.toLowerCase())) {
      return { success: false, error: `Product ID "${trimmedId}" already exists.` };
    }

    // Check foreign key
    if (!this.suppliers.some((s) => s.supplier_id === productData.supplier_id)) {
      return { success: false, error: `Supplier ID "${productData.supplier_id}" does not exist.` };
    }

    const timestamp = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      product_id: trimmedId,
      created_at: timestamp,
      updated_at: timestamp,
    };

    // Atomically create product & inventory record
    this.products.push(newProduct);
    const invId = `INV-${Date.now().toString().slice(-4)}`;
    this.inventory.push({
      inventory_id: invId,
      product_id: trimmedId,
      current_stock: initialStock,
      last_updated: timestamp,
    });

    if (initialStock > 0) {
      this.transactions.push({
        transaction_id: `TXN-${Date.now().toString().slice(-5)}`,
        product_id: trimmedId,
        transaction_type: 'STOCK_IN',
        quantity: initialStock,
        transaction_date: timestamp,
        reason: 'Initial stock setup on product registration',
        notes: 'Initial inventory load',
        user: 'Administrator',
      });
    }

    this.notify();
    return { success: true };
  }

  public updateProduct(updated: Product): { success: boolean; error?: string } {
    const idx = this.products.findIndex((p) => p.product_id === updated.product_id);
    if (idx === -1) return { success: false, error: 'Product not found.' };

    if (!updated.product_name.trim()) return { success: false, error: 'Product name is required.' };
    if (updated.unit_price < 0) return { success: false, error: 'Price cannot be negative.' };
    if (updated.reorder_level < 0) return { success: false, error: 'Reorder level cannot be negative.' };

    if (!this.suppliers.some((s) => s.supplier_id === updated.supplier_id)) {
      return { success: false, error: `Supplier ID "${updated.supplier_id}" does not exist.` };
    }

    this.products[idx] = {
      ...updated,
      updated_at: new Date().toISOString(),
    };
    this.notify();
    return { success: true };
  }

  public deleteProduct(productId: string): { success: boolean; error?: string } {
    // Check referential constraints
    const hasSales = this.sales.some((s) => s.product_id === productId);
    if (hasSales) {
      return { success: false, error: 'Cannot delete product: Historical sales records reference this product.' };
    }
    const hasActiveOrders = this.purchaseOrderItems.some((poi) => poi.product_id === productId);
    if (hasActiveOrders) {
      return { success: false, error: 'Cannot delete product: Existing purchase order items reference this product.' };
    }

    this.products = this.products.filter((p) => p.product_id !== productId);
    this.inventory = this.inventory.filter((i) => i.product_id !== productId);
    this.transactions = this.transactions.filter((t) => t.product_id !== productId);
    this.forecasts = this.forecasts.filter((f) => f.product_id !== productId);
    this.notify();
    return { success: true };
  }

  // ==========================================
  // INVENTORY TRANSACTIONS
  // ==========================================
  public updateInventoryStock(
    productId: string,
    type: TransactionType,
    quantity: number,
    reason: string,
    notes?: string,
    user: string = 'Administrator'
  ): { success: boolean; error?: string } {
    if (type !== 'MANUAL_ADJUSTMENT' && quantity <= 0) {
      return { success: false, error: 'Transaction quantity must be greater than zero.' };
    }
    if (type === 'MANUAL_ADJUSTMENT' && quantity === 0) {
      return { success: false, error: 'Adjustment quantity cannot be zero.' };
    }

    const inv = this.inventory.find((i) => i.product_id === productId);
    if (!inv) {
      return { success: false, error: `No inventory record found for Product ID ${productId}.` };
    }

    const currentStock = inv.current_stock;
    let newStock = currentStock;

    if (type === 'STOCK_IN' || type === 'RETURN' || type === 'PO_RECEIPT') {
      newStock = currentStock + quantity;
    } else if (type === 'STOCK_OUT' || type === 'SALE_DEDUCTION') {
      if (currentStock < quantity) {
        return {
          success: false,
          error: `Insufficient stock. Current stock is ${currentStock}, requested reduction is ${quantity}.`,
        };
      }
      newStock = currentStock - quantity;
    } else if (type === 'MANUAL_ADJUSTMENT') {
      // For manual adjustment, quantity represents the signed delta or target;
      // In this system, if notes specify direct target or delta:
      newStock = currentStock + quantity;
      if (newStock < 0) {
        return { success: false, error: 'Adjustment would result in negative stock quantity.' };
      }
    }

    const timestamp = new Date().toISOString();
    inv.current_stock = newStock;
    inv.last_updated = timestamp;

    this.transactions.push({
      transaction_id: `TXN-${Date.now().toString().slice(-6)}`,
      product_id: productId,
      transaction_type: type,
      quantity: type === 'STOCK_OUT' || type === 'SALE_DEDUCTION' ? -quantity : quantity,
      transaction_date: timestamp,
      reason,
      notes,
      user,
    });

    this.notify();
    return { success: true };
  }

  // ==========================================
  // SALES MANAGEMENT (ATOMIC TRANSACTION)
  // ==========================================
  public recordSale(
    productId: string,
    quantity: number,
    customUnitPrice?: number
  ): { success: boolean; error?: string; saleId?: string } {
    if (quantity <= 0) return { success: false, error: 'Sale quantity must be greater than zero.' };

    const product = this.products.find((p) => p.product_id === productId);
    if (!product) return { success: false, error: 'Selected product was not found.' };

    const inv = this.inventory.find((i) => i.product_id === productId);
    if (!inv) return { success: false, error: 'Inventory record not found.' };

    if (inv.current_stock < quantity) {
      return {
        success: false,
        error: `Insufficient stock for sale! Available: ${inv.current_stock}, Requested: ${quantity}.`,
      };
    }

    const unitPrice = customUnitPrice !== undefined ? customUnitPrice : product.unit_price;
    const totalAmount = parseFloat((quantity * unitPrice).toFixed(2));
    const saleId = `SAL-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toISOString();

    // Atomic execution
    inv.current_stock -= quantity;
    inv.last_updated = timestamp;

    this.sales.push({
      sale_id: saleId,
      product_id: productId,
      quantity_sold: quantity,
      unit_price: unitPrice,
      total_amount: totalAmount,
      sale_date: timestamp,
    });

    this.transactions.push({
      transaction_id: `TXN-${Date.now().toString().slice(-6)}`,
      product_id: productId,
      transaction_type: 'SALE_DEDUCTION',
      quantity: -quantity,
      transaction_date: timestamp,
      reason: `Customer Sale #${saleId}`,
      notes: `Sold ${quantity} @ $${unitPrice.toFixed(2)}`,
      user: 'Cashier / System',
    });

    this.notify();
    return { success: true, saleId };
  }

  // ==========================================
  // DEMAND FORECASTING (TRANSPARENT MOVING AVERAGE)
  // ==========================================
  public generateForecast(
    productId: string,
    period: ForecastPeriod,
    lookbackDays: number = 30
  ): { success: boolean; forecast?: Forecast; error?: string } {
    const product = this.products.find((p) => p.product_id === productId);
    if (!product) return { success: false, error: 'Product not found.' };

    // Get historical sales within lookback period
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - lookbackDays);

    const relevantSales = this.sales.filter(
      (s) => s.product_id === productId && new Date(s.sale_date) >= cutoff
    );

    if (relevantSales.length === 0) {
      return {
        success: false,
        error: `Insufficient historical sales data for ${product.product_name} within the last ${lookbackDays} days to generate an accurate forecast.`,
      };
    }

    const totalSold = relevantSales.reduce((sum, s) => sum + s.quantity_sold, 0);
    const dailyAverage = totalSold / lookbackDays;

    let horizonDays = 30;
    if (period === '7_DAYS') horizonDays = 7;
    else if (period === '30_DAYS') horizonDays = 30;
    else if (period === '90_DAYS') horizonDays = 90;
    else if (period === '6_MONTHS') horizonDays = 180;

    const predictedDemand = Math.max(1, Math.ceil(dailyAverage * horizonDays));
    const currentStock = this.getProductStock(productId);
    const stockShortage = Math.max(0, predictedDemand - currentStock);

    // Calculate transparent confidence based on sales consistency
    const daysWithSales = new Set(relevantSales.map((s) => s.sale_date.split('T')[0])).size;
    const frequencyRatio = Math.min(1, daysWithSales / Math.min(lookbackDays, 14));
    const confidenceScore = Math.round((80 + frequencyRatio * 18) * 10) / 10;

    const newForecast: Forecast = {
      forecast_id: `FC-${Date.now().toString().slice(-5)}`,
      product_id: productId,
      forecast_period: period,
      historical_period: `Last ${lookbackDays} Days`,
      predicted_demand: predictedDemand,
      daily_average: parseFloat(dailyAverage.toFixed(2)),
      historical_sales_sum: totalSold,
      current_stock: currentStock,
      stock_shortage: stockShortage,
      confidence_score: confidenceScore,
      generated_at: new Date().toISOString(),
    };

    this.forecasts.push(newForecast);
    this.notify();
    return { success: true, forecast: newForecast };
  }

  // ==========================================
  // REORDER RECOMMENDATIONS
  // ==========================================
  public getReorderRecommendations(): ReorderRecommendation[] {
    const recommendations: ReorderRecommendation[] = [];

    for (const product of this.products) {
      const stock = this.getProductStock(product.product_id);
      const supplier = this.suppliers.find((s) => s.supplier_id === product.supplier_id);
      const supplierName = supplier ? supplier.supplier_name : 'Unknown Supplier';

      // 30-day lookback sales
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      const recentSales = this.sales.filter(
        (s) => s.product_id === product.product_id && new Date(s.sale_date) >= cutoff
      );
      const totalSold = recentSales.reduce((sum, s) => sum + s.quantity_sold, 0);
      const dailyDemand = totalSold / 30;
      const forecasted30Day = Math.max(Math.ceil(dailyDemand * 30), Math.ceil(product.reorder_level * 1.2));

      const leadTime = this.settings.defaultLeadTimeDays;
      const leadTimeDemand = Math.ceil(dailyDemand * leadTime);
      const safetyStock = Math.ceil(product.reorder_level * 0.5);

      // Target reorder formula
      const targetStock = product.reorder_level * 2 + leadTimeDemand + safetyStock;
      const recommendedQty = Math.max(0, targetStock - stock);

      let priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'NORMAL' = 'NORMAL';
      if (stock === 0) {
        priority = 'CRITICAL';
      } else if (stock <= product.reorder_level * 0.5) {
        priority = 'CRITICAL';
      } else if (stock <= product.reorder_level) {
        priority = 'HIGH';
      } else if (stock <= product.reorder_level * 1.5 || stock < forecasted30Day) {
        priority = 'MEDIUM';
      }

      // Check if open PO already exists
      const hasOpenPO = this.purchaseOrders.some((po) => {
        if (po.status === 'Received' || po.status === 'Cancelled') return false;
        return this.purchaseOrderItems.some(
          (poi) => poi.po_id === po.po_id && poi.product_id === product.product_id
        );
      });

      const status = hasOpenPO ? 'ORDERED' : 'PENDING_REVIEW';

      if (priority !== 'NORMAL' || recommendedQty > 0) {
        recommendations.push({
          product_id: product.product_id,
          product_name: product.product_name,
          category: product.category,
          current_stock: stock,
          reorder_level: product.reorder_level,
          forecasted_demand: forecasted30Day,
          recommended_quantity: recommendedQty > 0 ? recommendedQty : product.reorder_level,
          supplier_id: product.supplier_id,
          supplier_name: supplierName,
          priority,
          status,
          lead_time_days: leadTime,
        });
      }
    }

    // Sort by priority critical first
    const priorityWeight = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, NORMAL: 1 };
    return recommendations.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
  }

  // ==========================================
  // PURCHASE ORDER MANAGEMENT
  // ==========================================
  public createPurchaseOrder(
    supplierId: string,
    items: { productId: string; quantity: number; unitPrice: number }[],
    expectedDelivery: string,
    notes?: string
  ): { success: boolean; poId?: string; error?: string } {
    if (!this.suppliers.some((s) => s.supplier_id === supplierId)) {
      return { success: false, error: 'Invalid supplier specified.' };
    }
    if (!items || items.length === 0) {
      return { success: false, error: 'Purchase order must contain at least one product item.' };
    }

    for (const item of items) {
      if (item.quantity <= 0) return { success: false, error: 'Item quantities must be greater than zero.' };
      if (!this.products.some((p) => p.product_id === item.productId)) {
        return { success: false, error: `Product ID "${item.productId}" does not exist.` };
      }
    }

    const poId = `PO-2026-${Date.now().toString().slice(-4)}`;
    let total = 0;

    items.forEach((item, idx) => {
      const subtotal = parseFloat((item.quantity * item.unitPrice).toFixed(2));
      total += subtotal;
      this.purchaseOrderItems.push({
        item_id: `POI-${Date.now().toString().slice(-4)}-${idx}`,
        po_id: poId,
        product_id: item.productId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        subtotal,
      });
    });

    const newPO: PurchaseOrder = {
      po_id: poId,
      supplier_id: supplierId,
      order_date: new Date().toISOString().split('T')[0],
      expected_delivery: expectedDelivery,
      status: 'Pending',
      total_amount: parseFloat(total.toFixed(2)),
      notes,
    };

    this.purchaseOrders.push(newPO);
    this.notify();
    return { success: true, poId };
  }

  public updatePOStatus(poId: string, newStatus: POStatus): { success: boolean; error?: string } {
    const po = this.purchaseOrders.find((p) => p.po_id === poId);
    if (!po) return { success: false, error: 'Purchase Order not found.' };

    const oldStatus = po.status;
    if (oldStatus === newStatus) return { success: true };

    // Prevent duplicate stock increments if already received
    if (oldStatus === 'Received' && newStatus !== 'Received') {
      return { success: false, error: 'Cannot alter status of an already received Purchase Order.' };
    }

    // When status changes to Received: replenish inventory atomically
    if (newStatus === 'Received' && oldStatus !== 'Received') {
      const items = this.purchaseOrderItems.filter((i) => i.po_id === poId);
      const timestamp = new Date().toISOString();

      for (const item of items) {
        const inv = this.inventory.find((i) => i.product_id === item.product_id);
        if (inv) {
          inv.current_stock += item.quantity;
          inv.last_updated = timestamp;
        }

        this.transactions.push({
          transaction_id: `TXN-${Date.now().toString().slice(-6)}`,
          product_id: item.product_id,
          transaction_type: 'PO_RECEIPT',
          quantity: item.quantity,
          transaction_date: timestamp,
          reason: `Receipt of Purchase Order ${poId}`,
          notes: `Supplier replenishment fulfillment`,
          user: 'Procurement Clerk',
        });
      }
    }

    po.status = newStatus;
    this.notify();
    return { success: true };
  }

  // ==========================================
  // SUPPLIERS MANAGEMENT
  // ==========================================
  public addSupplier(supplier: Supplier): { success: boolean; error?: string } {
    const id = supplier.supplier_id.trim();
    if (!id) return { success: false, error: 'Supplier ID is required.' };
    if (!supplier.supplier_name.trim()) return { success: false, error: 'Supplier name is required.' };
    if (this.suppliers.some((s) => s.supplier_id.toLowerCase() === id.toLowerCase())) {
      return { success: false, error: `Supplier ID "${id}" already exists.` };
    }

    this.suppliers.push({
      ...supplier,
      supplier_id: id,
      created_at: new Date().toISOString(),
    });
    this.notify();
    return { success: true };
  }

  public updateSupplier(supplier: Supplier): { success: boolean; error?: string } {
    const idx = this.suppliers.findIndex((s) => s.supplier_id === supplier.supplier_id);
    if (idx === -1) return { success: false, error: 'Supplier not found.' };

    this.suppliers[idx] = { ...supplier };
    this.notify();
    return { success: true };
  }

  public deleteSupplier(supplierId: string): { success: boolean; error?: string } {
    // Check referential integrity
    const hasProducts = this.products.some((p) => p.supplier_id === supplierId);
    if (hasProducts) {
      return {
        success: false,
        error: 'Cannot delete supplier: Existing products are supplied by this vendor. Reassign them first.',
      };
    }
    const hasPOs = this.purchaseOrders.some((po) => po.supplier_id === supplierId);
    if (hasPOs) {
      return {
        success: false,
        error: 'Cannot delete supplier: Existing purchase orders reference this vendor.',
      };
    }

    this.suppliers = this.suppliers.filter((s) => s.supplier_id !== supplierId);
    this.notify();
    return { success: true };
  }
}

export const db = new DatabaseService();

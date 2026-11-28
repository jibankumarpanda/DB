import { Product, Supplier, Inventory, Sale, InventoryTransaction, Forecast, PurchaseOrder, PurchaseOrderItem, AppSettings } from '../types/db';

export const initialSettings: AppSettings = {
  currency: 'USD',
  dateFormat: 'YYYY-MM-DD',
  defaultForecastPeriod: '30_DAYS',
  defaultLeadTimeDays: 7,
  safetyStockFactor: 1.25,
  lowStockThresholdFactor: 1.5,
  theme: 'dark',
  notificationsEnabled: true,
};

export const initialSuppliers: Supplier[] = [
  {
    supplier_id: 'SUP-101',
    supplier_name: 'Apex Semiconductor & Displays',
    contact_person: 'Marcus Vance',
    email: 'marcus.v@apexsemi.com',
    phone: '+1 (555) 234-8901',
    address: '450 Technology Parkway, San Jose, CA 95110',
    notes: 'Primary supplier for high-end microchips, monitors, and precision electronics.',
    created_at: '2026-01-15T09:00:00Z',
  },
  {
    supplier_id: 'SUP-102',
    supplier_name: 'BioHealth Laboratories Ltd.',
    contact_person: 'Dr. Sarah Jenkins',
    email: 'sjenkins@biohealthlab.org',
    phone: '+1 (555) 456-1122',
    address: '88 Innovation Way, Boston, MA 02115',
    notes: 'Certified medical & diagnostic supplies vendor. Strict cold-chain logistics.',
    created_at: '2026-01-20T10:30:00Z',
  },
  {
    supplier_id: 'SUP-103',
    supplier_name: 'Verdant Organic Foods Corp',
    contact_person: 'Elena Rostova',
    email: 'supply@verdantorganics.com',
    phone: '+1 (555) 789-3344',
    address: '12 Harvest Valley Rd, Portland, OR 97201',
    notes: 'Premium organic grocery, artisan grains, and bulk dried pantry goods.',
    created_at: '2026-02-01T08:15:00Z',
  },
  {
    supplier_id: 'SUP-104',
    supplier_name: 'OmniCraft Apparel Works',
    contact_person: 'Julian Thorne',
    email: 'jthorne@omnicraft.net',
    phone: '+1 (555) 901-4455',
    address: '77 Fashion Avenue, New York, NY 10018',
    notes: 'Sustainable organic cotton apparel, workwear, and athletic fabrics.',
    created_at: '2026-02-10T11:00:00Z',
  },
  {
    supplier_id: 'SUP-105',
    supplier_name: 'Nordic Living Essentials',
    contact_person: 'Freja Lindqvist',
    email: 'orders@nordicliving.se',
    phone: '+1 (555) 345-6677',
    address: '310 Design District, Minneapolis, MN 55401',
    notes: 'Minimalist kitchenware, cookware sets, and ergonomic home decor.',
    created_at: '2026-02-18T14:20:00Z',
  },
  {
    supplier_id: 'SUP-106',
    supplier_name: 'Summit Office Solutions',
    contact_person: 'Kenneth Wu',
    email: 'kwu@summitofficesupply.com',
    phone: '+1 (555) 678-8899',
    address: '500 Enterprise Blvd, Austin, TX 78701',
    notes: 'Commercial ergonomics, recycled paper, printer consumables, and desks.',
    created_at: '2026-03-01T09:45:00Z',
  },
  {
    supplier_id: 'SUP-107',
    supplier_name: 'Quantum Logic Systems',
    contact_person: 'Deepak Patel',
    email: 'dpatel@quantumlogic.io',
    phone: '+1 (555) 890-1234',
    address: '120 Silicon Alley, Seattle, WA 98101',
    notes: 'High-speed networking gear, enterprise SSDs, and power accessories.',
    created_at: '2026-03-12T13:10:00Z',
  },
  {
    supplier_id: 'SUP-108',
    supplier_name: 'PureLife Personal Care',
    contact_person: 'Alicia Morales',
    email: 'amorales@purelifecare.com',
    phone: '+1 (555) 123-9900',
    address: '22 Ocean Drive, Miami, FL 33139',
    notes: 'Dermatological skincare, sanitizers, and wellness consumables.',
    created_at: '2026-03-22T16:00:00Z',
  },
];

export const initialProducts: Product[] = [
  // Electronics
  {
    product_id: 'PRD-EL-01',
    product_name: 'UltraSharp 27" 4K IPS Monitor',
    category: 'Electronics',
    description: 'Factory-calibrated 4K UHD display with 99% sRGB, USB-C 90W PD hub.',
    unit_price: 449.99,
    reorder_level: 15,
    supplier_id: 'SUP-101',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-11-20T14:30:00Z',
  },
  {
    product_id: 'PRD-EL-02',
    product_name: 'Enterprise NVMe M.2 2TB SSD',
    category: 'Electronics',
    description: 'PCIe Gen 4.0 ultra-speed solid state drive with dedicated thermal heatsink.',
    unit_price: 189.50,
    reorder_level: 25,
    supplier_id: 'SUP-107',
    created_at: '2026-02-05T11:20:00Z',
    updated_at: '2026-11-22T09:15:00Z',
  },
  {
    product_id: 'PRD-EL-03',
    product_name: 'Noise-Canceling Wireless Headset',
    category: 'Electronics',
    description: 'Over-ear active noise cancellation with 40-hour battery and boom mic.',
    unit_price: 129.99,
    reorder_level: 30,
    supplier_id: 'SUP-101',
    created_at: '2026-02-10T15:45:00Z',
    updated_at: '2026-11-26T16:20:00Z',
  },
  {
    product_id: 'PRD-EL-04',
    product_name: 'GaN 100W Multi-Port Fast Charger',
    category: 'Electronics',
    description: 'Compact 3x USB-C + 1x USB-A universal fast wall adapter.',
    unit_price: 49.99,
    reorder_level: 40,
    supplier_id: 'SUP-107',
    created_at: '2026-02-15T08:30:00Z',
    updated_at: '2026-11-25T11:40:00Z',
  },

  // Healthcare
  {
    product_id: 'PRD-HC-01',
    product_name: 'Digital Upper Arm BP Monitor',
    category: 'Healthcare',
    description: 'Clinical grade blood pressure monitor with arrhythmia indicator and memory.',
    unit_price: 59.95,
    reorder_level: 20,
    supplier_id: 'SUP-102',
    created_at: '2026-02-18T10:00:00Z',
    updated_at: '2026-11-24T13:10:00Z',
  },
  {
    product_id: 'PRD-HC-02',
    product_name: 'Hospital-Grade Pulse Oximeter',
    category: 'Healthcare',
    description: 'Fingertip SpO2 oxygen saturation monitor with OLED waveform.',
    unit_price: 24.50,
    reorder_level: 35,
    supplier_id: 'SUP-102',
    created_at: '2026-02-22T14:15:00Z',
    updated_at: '2026-11-27T10:00:00Z',
  },
  {
    product_id: 'PRD-HC-03',
    product_name: 'Nitrile Examination Gloves (Box 100)',
    category: 'Healthcare',
    description: 'Powder-free, latex-free medical examination gloves with textured fingertips.',
    unit_price: 14.99,
    reorder_level: 50,
    supplier_id: 'SUP-102',
    created_at: '2026-03-01T09:00:00Z',
    updated_at: '2026-11-27T17:45:00Z',
  },
  {
    product_id: 'PRD-HC-04',
    product_name: 'Infrared Non-Contact Thermometer',
    category: 'Healthcare',
    description: 'Instant 1-second temperature detection with high fever alarm.',
    unit_price: 34.00,
    reorder_level: 25,
    supplier_id: 'SUP-102',
    created_at: '2026-03-05T12:00:00Z',
    updated_at: '2026-11-21T08:30:00Z',
  },

  // Grocery
  {
    product_id: 'PRD-GR-01',
    product_name: 'Organic Fair-Trade Espresso Beans (1kg)',
    category: 'Grocery',
    description: 'Single-origin Ethiopian highland dark roast Arabica whole beans.',
    unit_price: 22.50,
    reorder_level: 45,
    supplier_id: 'SUP-103',
    created_at: '2026-03-10T11:00:00Z',
    updated_at: '2026-11-25T14:20:00Z',
  },
  {
    product_id: 'PRD-GR-02',
    product_name: 'Raw Cold-Pressed Extra Virgin Olive Oil (750ml)',
    category: 'Grocery',
    description: 'Estate-bottled unrefined cold-pressed Greek Koroneiki olives.',
    unit_price: 18.75,
    reorder_level: 30,
    supplier_id: 'SUP-103',
    created_at: '2026-03-14T09:30:00Z',
    updated_at: '2026-11-26T12:00:00Z',
  },
  {
    product_id: 'PRD-GR-03',
    product_name: 'Organic Raw Wildflower Honey (500g)',
    category: 'Grocery',
    description: 'Unfiltered, unpasteurized honey harvested from organic wildflower meadows.',
    unit_price: 12.80,
    reorder_level: 40,
    supplier_id: 'SUP-103',
    created_at: '2026-03-20T16:00:00Z',
    updated_at: '2026-11-27T11:15:00Z',
  },
  {
    product_id: 'PRD-GR-04',
    product_name: 'Artisan Sourdough Flour Blend (5kg)',
    category: 'Grocery',
    description: 'Stone-milled non-GMO heirloom unbleached bread flour.',
    unit_price: 16.50,
    reorder_level: 25,
    supplier_id: 'SUP-103',
    created_at: '2026-03-25T13:45:00Z',
    updated_at: '2026-11-23T15:30:00Z',
  },

  // Clothing
  {
    product_id: 'PRD-CL-01',
    product_name: 'Heavyweight Heavy-Cotton Oversized Tee',
    category: 'Clothing',
    description: 'Pre-shrunk 260 GSM organic combed ring-spun cotton unisex t-shirt.',
    unit_price: 28.00,
    reorder_level: 50,
    supplier_id: 'SUP-104',
    created_at: '2026-04-02T10:15:00Z',
    updated_at: '2026-11-26T10:45:00Z',
  },
  {
    product_id: 'PRD-CL-02',
    product_name: 'All-Weather Technical Windbreaker',
    category: 'Clothing',
    description: 'Waterproof breathable shell with taped seams and packable hood.',
    unit_price: 89.00,
    reorder_level: 20,
    supplier_id: 'SUP-104',
    created_at: '2026-04-08T14:30:00Z',
    updated_at: '2026-11-20T17:00:00Z',
  },
  {
    product_id: 'PRD-CL-03',
    product_name: 'Thermal Merino Wool Crew Socks (3-Pack)',
    category: 'Clothing',
    description: 'Cushioned sole trail performance wool socks with arch compression.',
    unit_price: 21.99,
    reorder_level: 35,
    supplier_id: 'SUP-104',
    created_at: '2026-04-15T09:00:00Z',
    updated_at: '2026-11-27T14:10:00Z',
  },

  // Home & Kitchen
  {
    product_id: 'PRD-HK-01',
    product_name: 'Tri-Ply Stainless Steel Sauté Pan 3.5Qt',
    category: 'Home & Kitchen',
    description: 'Induction-compatible triple layer encapsulated aluminum core skillet.',
    unit_price: 74.99,
    reorder_level: 18,
    supplier_id: 'SUP-105',
    created_at: '2026-04-20T11:00:00Z',
    updated_at: '2026-11-25T16:40:00Z',
  },
  {
    product_id: 'PRD-HK-02',
    product_name: 'Precision Gooseneck Electric Kettle',
    category: 'Home & Kitchen',
    description: '1.0L variable temperature electric pour-over kettle with keep-warm.',
    unit_price: 68.50,
    reorder_level: 15,
    supplier_id: 'SUP-105',
    created_at: '2026-04-25T15:20:00Z',
    updated_at: '2026-11-26T09:30:00Z',
  },
  {
    product_id: 'PRD-HK-03',
    product_name: 'Ceramic Pour-Over Coffee Dripper Set',
    category: 'Home & Kitchen',
    description: 'Handmade ribbed matte ceramic conical brewer with heat-resistant decanter.',
    unit_price: 32.00,
    reorder_level: 20,
    supplier_id: 'SUP-105',
    created_at: '2026-05-02T10:30:00Z',
    updated_at: '2026-11-21T13:00:00Z',
  },

  // Office Supplies
  {
    product_id: 'PRD-OF-01',
    product_name: 'Ergonomic Mesh Task Chair with Lumbar',
    category: 'Office Supplies',
    description: 'Multi-tilt 3D armrest breathable high-density mesh office chair.',
    unit_price: 249.00,
    reorder_level: 10,
    supplier_id: 'SUP-106',
    created_at: '2026-05-10T13:00:00Z',
    updated_at: '2026-11-24T15:10:00Z',
  },
  {
    product_id: 'PRD-OF-02',
    product_name: 'Recycled Heavyweight Copy Paper (Case 5 Reams)',
    category: 'Office Supplies',
    description: '92 bright 20lb acid-free FSC-certified copy paper (2500 sheets).',
    unit_price: 38.99,
    reorder_level: 30,
    supplier_id: 'SUP-106',
    created_at: '2026-05-15T08:45:00Z',
    updated_at: '2026-11-27T09:20:00Z',
  },
  {
    product_id: 'PRD-OF-03',
    product_name: 'Dual Monitor Heavy-Duty Spring Arm',
    category: 'Office Supplies',
    description: 'Gas spring counterbalance desk clamp mount supporting up to 32" screens.',
    unit_price: 79.50,
    reorder_level: 12,
    supplier_id: 'SUP-106',
    created_at: '2026-05-20T14:10:00Z',
    updated_at: '2026-11-22T11:45:00Z',
  },

  // Personal Care
  {
    product_id: 'PRD-PC-01',
    product_name: 'Hydrating Botanical Hand Sanitizer (500ml)',
    category: 'Healthcare',
    description: '70% sugarcane ethanol with aloe vera, tea tree, and essential oils.',
    unit_price: 9.99,
    reorder_level: 60,
    supplier_id: 'SUP-108',
    created_at: '2026-06-01T10:00:00Z',
    updated_at: '2026-11-27T12:30:00Z',
  },
];

// Initial inventory balances strategically calibrated across statuses:
// HEALTHY (> 1.5 * reorder), LOW (reorder < stock <= 1.5 * reorder), CRITICAL (0 < stock <= reorder), OUT_OF_STOCK (0)
export const initialInventory: Inventory[] = [
  { inventory_id: 'INV-001', product_id: 'PRD-EL-01', current_stock: 42, last_updated: '2026-11-25T14:00:00Z' }, // HEALTHY (reorder: 15)
  { inventory_id: 'INV-002', product_id: 'PRD-EL-02', current_stock: 12, last_updated: '2026-11-27T08:30:00Z' }, // CRITICAL (reorder: 25)
  { inventory_id: 'INV-003', product_id: 'PRD-EL-03', current_stock: 0,  last_updated: '2026-11-26T16:20:00Z' }, // OUT_OF_STOCK (reorder: 30)
  { inventory_id: 'INV-004', product_id: 'PRD-EL-04', current_stock: 48, last_updated: '2026-11-24T11:40:00Z' }, // LOW (reorder: 40)
  
  { inventory_id: 'INV-005', product_id: 'PRD-HC-01', current_stock: 35, last_updated: '2026-11-24T13:10:00Z' }, // HEALTHY (reorder: 20)
  { inventory_id: 'INV-006', product_id: 'PRD-HC-02', current_stock: 18, last_updated: '2026-11-27T10:00:00Z' }, // CRITICAL (reorder: 35)
  { inventory_id: 'INV-007', product_id: 'PRD-HC-03', current_stock: 120, last_updated: '2026-11-27T17:45:00Z' }, // HEALTHY (reorder: 50)
  { inventory_id: 'INV-008', product_id: 'PRD-HC-04', current_stock: 0,  last_updated: '2026-11-21T08:30:00Z' }, // OUT_OF_STOCK (reorder: 25)
  
  { inventory_id: 'INV-009', product_id: 'PRD-GR-01', current_stock: 85, last_updated: '2026-11-25T14:20:00Z' }, // HEALTHY (reorder: 45)
  { inventory_id: 'INV-010', product_id: 'PRD-GR-02', current_stock: 38, last_updated: '2026-11-26T12:00:00Z' }, // LOW (reorder: 30, <=45)
  { inventory_id: 'INV-011', product_id: 'PRD-GR-03', current_stock: 22, last_updated: '2026-11-27T11:15:00Z' }, // CRITICAL (reorder: 40)
  { inventory_id: 'INV-012', product_id: 'PRD-GR-04', current_stock: 60, last_updated: '2026-11-23T15:30:00Z' }, // HEALTHY (reorder: 25)
  
  { inventory_id: 'INV-013', product_id: 'PRD-CL-01', current_stock: 140, last_updated: '2026-11-26T10:45:00Z' }, // HEALTHY (reorder: 50)
  { inventory_id: 'INV-014', product_id: 'PRD-CL-02', current_stock: 8,  last_updated: '2026-11-20T17:00:00Z' }, // CRITICAL (reorder: 20)
  { inventory_id: 'INV-015', product_id: 'PRD-CL-03', current_stock: 42, last_updated: '2026-11-27T14:10:00Z' }, // LOW (reorder: 35)
  
  { inventory_id: 'INV-016', product_id: 'PRD-HK-01', current_stock: 24, last_updated: '2026-11-25T16:40:00Z' }, // LOW (reorder: 18)
  { inventory_id: 'INV-017', product_id: 'PRD-HK-02', current_stock: 32, last_updated: '2026-11-26T09:30:00Z' }, // HEALTHY (reorder: 15)
  { inventory_id: 'INV-018', product_id: 'PRD-HK-03', current_stock: 5,  last_updated: '2026-11-21T13:00:00Z' }, // CRITICAL (reorder: 20)
  
  { inventory_id: 'INV-019', product_id: 'PRD-OF-01', current_stock: 16, last_updated: '2026-11-24T15:10:00Z' }, // HEALTHY (reorder: 10)
  { inventory_id: 'INV-020', product_id: 'PRD-OF-02', current_stock: 0,  last_updated: '2026-11-27T09:20:00Z' }, // OUT_OF_STOCK (reorder: 30)
  { inventory_id: 'INV-021', product_id: 'PRD-OF-03', current_stock: 14, last_updated: '2026-11-22T11:45:00Z' }, // LOW (reorder: 12)
  { inventory_id: 'INV-022', product_id: 'PRD-PC-01', current_stock: 180, last_updated: '2026-11-27T12:30:00Z' }, // HEALTHY (reorder: 60)
];

// 60+ Sales Records spanning multiple weeks
export const initialSales: Sale[] = [
  // PRD-EL-01
  { sale_id: 'SAL-1001', product_id: 'PRD-EL-01', quantity_sold: 2, unit_price: 449.99, total_amount: 899.98, sale_date: '2026-11-02T10:15:00Z' },
  { sale_id: 'SAL-1002', product_id: 'PRD-EL-01', quantity_sold: 1, unit_price: 449.99, total_amount: 449.99, sale_date: '2026-11-05T14:20:00Z' },
  { sale_id: 'SAL-1003', product_id: 'PRD-EL-01', quantity_sold: 3, unit_price: 449.99, total_amount: 1349.97, sale_date: '2026-11-10T11:00:00Z' },
  { sale_id: 'SAL-1004', product_id: 'PRD-EL-01', quantity_sold: 2, unit_price: 449.99, total_amount: 899.98, sale_date: '2026-11-16T16:45:00Z' },
  { sale_id: 'SAL-1005', product_id: 'PRD-EL-01', quantity_sold: 4, unit_price: 449.99, total_amount: 1799.96, sale_date: '2026-11-22T13:30:00Z' },
  { sale_id: 'SAL-1006', product_id: 'PRD-EL-01', quantity_sold: 2, unit_price: 449.99, total_amount: 899.98, sale_date: '2026-11-26T15:10:00Z' },

  // PRD-EL-02 (High velocity)
  { sale_id: 'SAL-1007', product_id: 'PRD-EL-02', quantity_sold: 5, unit_price: 189.50, total_amount: 947.50, sale_date: '2026-11-01T09:30:00Z' },
  { sale_id: 'SAL-1008', product_id: 'PRD-EL-02', quantity_sold: 8, unit_price: 189.50, total_amount: 1516.00, sale_date: '2026-11-06T12:15:00Z' },
  { sale_id: 'SAL-1009', product_id: 'PRD-EL-02', quantity_sold: 6, unit_price: 189.50, total_amount: 1137.00, sale_date: '2026-11-12T17:00:00Z' },
  { sale_id: 'SAL-1010', product_id: 'PRD-EL-02', quantity_sold: 10, unit_price: 189.50, total_amount: 1895.00, sale_date: '2026-11-18T10:45:00Z' },
  { sale_id: 'SAL-1011', product_id: 'PRD-EL-02', quantity_sold: 7, unit_price: 189.50, total_amount: 1326.50, sale_date: '2026-11-23T14:50:00Z' },
  { sale_id: 'SAL-1012', product_id: 'PRD-EL-02', quantity_sold: 4, unit_price: 189.50, total_amount: 758.00, sale_date: '2026-11-27T08:30:00Z' },

  // PRD-EL-03 (Depleted)
  { sale_id: 'SAL-1013', product_id: 'PRD-EL-03', quantity_sold: 4, unit_price: 129.99, total_amount: 519.96, sale_date: '2026-11-03T11:20:00Z' },
  { sale_id: 'SAL-1014', product_id: 'PRD-EL-03', quantity_sold: 6, unit_price: 129.99, total_amount: 779.94, sale_date: '2026-11-09T15:10:00Z' },
  { sale_id: 'SAL-1015', product_id: 'PRD-EL-03', quantity_sold: 8, unit_price: 129.99, total_amount: 1039.92, sale_date: '2026-11-17T13:40:00Z' },
  { sale_id: 'SAL-1016', product_id: 'PRD-EL-03', quantity_sold: 12, unit_price: 129.99, total_amount: 1559.88, sale_date: '2026-11-26T16:20:00Z' },

  // PRD-HC-01
  { sale_id: 'SAL-1017', product_id: 'PRD-HC-01', quantity_sold: 3, unit_price: 59.95, total_amount: 179.85, sale_date: '2026-11-04T10:00:00Z' },
  { sale_id: 'SAL-1018', product_id: 'PRD-HC-01', quantity_sold: 5, unit_price: 59.95, total_amount: 299.75, sale_date: '2026-11-11T12:30:00Z' },
  { sale_id: 'SAL-1019', product_id: 'PRD-HC-01', quantity_sold: 4, unit_price: 59.95, total_amount: 239.80, sale_date: '2026-11-19T14:15:00Z' },
  { sale_id: 'SAL-1020', product_id: 'PRD-HC-01', quantity_sold: 6, unit_price: 59.95, total_amount: 359.70, sale_date: '2026-11-24T13:10:00Z' },

  // PRD-HC-02
  { sale_id: 'SAL-1021', product_id: 'PRD-HC-02', quantity_sold: 6, unit_price: 24.50, total_amount: 147.00, sale_date: '2026-11-02T16:20:00Z' },
  { sale_id: 'SAL-1022', product_id: 'PRD-HC-02', quantity_sold: 10, unit_price: 24.50, total_amount: 245.00, sale_date: '2026-11-08T09:40:00Z' },
  { sale_id: 'SAL-1023', product_id: 'PRD-HC-02', quantity_sold: 12, unit_price: 24.50, total_amount: 294.00, sale_date: '2026-11-15T11:55:00Z' },
  { sale_id: 'SAL-1024', product_id: 'PRD-HC-02', quantity_sold: 9, unit_price: 24.50, total_amount: 220.50, sale_date: '2026-11-22T15:20:00Z' },
  { sale_id: 'SAL-1025', product_id: 'PRD-HC-02', quantity_sold: 8, unit_price: 24.50, total_amount: 196.00, sale_date: '2026-11-27T10:00:00Z' },

  // PRD-HC-03
  { sale_id: 'SAL-1026', product_id: 'PRD-HC-03', quantity_sold: 15, unit_price: 14.99, total_amount: 224.85, sale_date: '2026-11-05T14:00:00Z' },
  { sale_id: 'SAL-1027', product_id: 'PRD-HC-03', quantity_sold: 20, unit_price: 14.99, total_amount: 299.80, sale_date: '2026-11-13T10:30:00Z' },
  { sale_id: 'SAL-1028', product_id: 'PRD-HC-03', quantity_sold: 18, unit_price: 14.99, total_amount: 269.82, sale_date: '2026-11-21T16:45:00Z' },
  { sale_id: 'SAL-1029', product_id: 'PRD-HC-03', quantity_sold: 25, unit_price: 14.99, total_amount: 374.75, sale_date: '2026-11-27T17:45:00Z' },

  // PRD-GR-01
  { sale_id: 'SAL-1030', product_id: 'PRD-GR-01', quantity_sold: 10, unit_price: 22.50, total_amount: 225.00, sale_date: '2026-11-03T08:30:00Z' },
  { sale_id: 'SAL-1031', product_id: 'PRD-GR-01', quantity_sold: 14, unit_price: 22.50, total_amount: 315.00, sale_date: '2026-11-10T14:15:00Z' },
  { sale_id: 'SAL-1032', product_id: 'PRD-GR-01', quantity_sold: 12, unit_price: 22.50, total_amount: 270.00, sale_date: '2026-11-17T09:20:00Z' },
  { sale_id: 'SAL-1033', product_id: 'PRD-GR-01', quantity_sold: 16, unit_price: 22.50, total_amount: 360.00, sale_date: '2026-11-25T14:20:00Z' },

  // PRD-GR-02
  { sale_id: 'SAL-1034', product_id: 'PRD-GR-02', quantity_sold: 5, unit_price: 18.75, total_amount: 93.75, sale_date: '2026-11-04T13:40:00Z' },
  { sale_id: 'SAL-1035', product_id: 'PRD-GR-02', quantity_sold: 8, unit_price: 18.75, total_amount: 150.00, sale_date: '2026-11-12T11:10:00Z' },
  { sale_id: 'SAL-1036', product_id: 'PRD-GR-02', quantity_sold: 7, unit_price: 18.75, total_amount: 131.25, sale_date: '2026-11-20T15:30:00Z' },
  { sale_id: 'SAL-1037', product_id: 'PRD-GR-02', quantity_sold: 11, unit_price: 18.75, total_amount: 206.25, sale_date: '2026-11-26T12:00:00Z' },

  // PRD-GR-03
  { sale_id: 'SAL-1038', product_id: 'PRD-GR-03', quantity_sold: 8, unit_price: 12.80, total_amount: 102.40, sale_date: '2026-11-07T10:00:00Z' },
  { sale_id: 'SAL-1039', product_id: 'PRD-GR-03', quantity_sold: 12, unit_price: 12.80, total_amount: 153.60, sale_date: '2026-11-16T14:45:00Z' },
  { sale_id: 'SAL-1040', product_id: 'PRD-GR-03', quantity_sold: 10, unit_price: 12.80, total_amount: 128.00, sale_date: '2026-11-27T11:15:00Z' },

  // PRD-CL-01
  { sale_id: 'SAL-1041', product_id: 'PRD-CL-01', quantity_sold: 15, unit_price: 28.00, total_amount: 420.00, sale_date: '2026-11-06T15:20:00Z' },
  { sale_id: 'SAL-1042', product_id: 'PRD-CL-01', quantity_sold: 22, unit_price: 28.00, total_amount: 616.00, sale_date: '2026-11-14T11:30:00Z' },
  { sale_id: 'SAL-1043', product_id: 'PRD-CL-01', quantity_sold: 18, unit_price: 28.00, total_amount: 504.00, sale_date: '2026-11-21T17:10:00Z' },
  { sale_id: 'SAL-1044', product_id: 'PRD-CL-01', quantity_sold: 20, unit_price: 28.00, total_amount: 560.00, sale_date: '2026-11-26T10:45:00Z' },

  // PRD-CL-02
  { sale_id: 'SAL-1045', product_id: 'PRD-CL-02', quantity_sold: 4, unit_price: 89.00, total_amount: 356.00, sale_date: '2026-11-08T12:00:00Z' },
  { sale_id: 'SAL-1046', product_id: 'PRD-CL-02', quantity_sold: 5, unit_price: 89.00, total_amount: 445.00, sale_date: '2026-11-15T16:30:00Z' },
  { sale_id: 'SAL-1047', product_id: 'PRD-CL-02', quantity_sold: 6, unit_price: 89.00, total_amount: 534.00, sale_date: '2026-11-20T17:00:00Z' },

  // PRD-HK-01
  { sale_id: 'SAL-1048', product_id: 'PRD-HK-01', quantity_sold: 2, unit_price: 74.99, total_amount: 149.98, sale_date: '2026-11-09T10:15:00Z' },
  { sale_id: 'SAL-1049', product_id: 'PRD-HK-01', quantity_sold: 4, unit_price: 74.99, total_amount: 299.96, sale_date: '2026-11-18T13:40:00Z' },
  { sale_id: 'SAL-1050', product_id: 'PRD-HK-01', quantity_sold: 3, unit_price: 74.99, total_amount: 224.97, sale_date: '2026-11-25T16:40:00Z' },

  // PRD-HK-02
  { sale_id: 'SAL-1051', product_id: 'PRD-HK-02', quantity_sold: 3, unit_price: 68.50, total_amount: 205.50, sale_date: '2026-11-10T11:20:00Z' },
  { sale_id: 'SAL-1052', product_id: 'PRD-HK-02', quantity_sold: 5, unit_price: 68.50, total_amount: 342.50, sale_date: '2026-11-19T14:50:00Z' },
  { sale_id: 'SAL-1053', product_id: 'PRD-HK-02', quantity_sold: 4, unit_price: 68.50, total_amount: 274.00, sale_date: '2026-11-26T09:30:00Z' },

  // PRD-OF-01
  { sale_id: 'SAL-1054', product_id: 'PRD-OF-01', quantity_sold: 2, unit_price: 249.00, total_amount: 498.00, sale_date: '2026-11-11T15:10:00Z' },
  { sale_id: 'SAL-1055', product_id: 'PRD-OF-01', quantity_sold: 3, unit_price: 249.00, total_amount: 747.00, sale_date: '2026-11-24T15:10:00Z' },

  // PRD-OF-02
  { sale_id: 'SAL-1056', product_id: 'PRD-OF-02', quantity_sold: 8, unit_price: 38.99, total_amount: 311.92, sale_date: '2026-11-05T09:30:00Z' },
  { sale_id: 'SAL-1057', product_id: 'PRD-OF-02', quantity_sold: 14, unit_price: 38.99, total_amount: 545.86, sale_date: '2026-11-13T12:00:00Z' },
  { sale_id: 'SAL-1058', product_id: 'PRD-OF-02', quantity_sold: 16, unit_price: 38.99, total_amount: 623.84, sale_date: '2026-11-21T16:15:00Z' },
  { sale_id: 'SAL-1059', product_id: 'PRD-OF-02', quantity_sold: 12, unit_price: 38.99, total_amount: 467.88, sale_date: '2026-11-27T09:20:00Z' },

  // PRD-PC-01
  { sale_id: 'SAL-1060', product_id: 'PRD-PC-01', quantity_sold: 25, unit_price: 9.99, total_amount: 249.75, sale_date: '2026-11-08T10:40:00Z' },
  { sale_id: 'SAL-1061', product_id: 'PRD-PC-01', quantity_sold: 35, unit_price: 9.99, total_amount: 349.65, sale_date: '2026-11-17T13:20:00Z' },
  { sale_id: 'SAL-1062', product_id: 'PRD-PC-01', quantity_sold: 40, unit_price: 9.99, total_amount: 399.60, sale_date: '2026-11-27T12:30:00Z' },
];

// 35+ Inventory Transactions
export const initialTransactions: InventoryTransaction[] = [
  { transaction_id: 'TXN-901', product_id: 'PRD-EL-01', transaction_type: 'STOCK_IN', quantity: 30, transaction_date: '2026-11-01T08:00:00Z', reason: 'Restocking shipment', notes: 'PO-301 inbound fulfillment', user: 'Admin' },
  { transaction_id: 'TXN-902', product_id: 'PRD-EL-01', transaction_type: 'SALE_DEDUCTION', quantity: 2, transaction_date: '2026-11-02T10:15:00Z', reason: 'Customer purchase', notes: 'Invoice SAL-1001', user: 'Sales Clerk' },
  { transaction_id: 'TXN-903', product_id: 'PRD-EL-01', transaction_type: 'RETURN', quantity: 1, transaction_date: '2026-11-04T11:00:00Z', reason: 'Customer change of mind', notes: 'Unopened box re-entered into inventory', user: 'Admin' },
  { transaction_id: 'TXN-904', product_id: 'PRD-EL-02', transaction_type: 'STOCK_IN', quantity: 40, transaction_date: '2026-10-28T09:30:00Z', reason: 'Factory batch intake', notes: 'Batch #Q7712', user: 'Admin' },
  { transaction_id: 'TXN-905', product_id: 'PRD-EL-02', transaction_type: 'MANUAL_ADJUSTMENT', quantity: -2, transaction_date: '2026-11-15T14:00:00Z', reason: 'Stock audit shrinkage', notes: 'Damaged packaging during shelf relocation', user: 'Warehouse Mgr' },
  { transaction_id: 'TXN-906', product_id: 'PRD-EL-03', transaction_type: 'STOCK_OUT', quantity: 5, transaction_date: '2026-11-08T10:00:00Z', reason: 'Internal test bench demo units', notes: 'Internal testing requisition', user: 'Admin' },
  { transaction_id: 'TXN-907', product_id: 'PRD-HC-01', transaction_type: 'STOCK_IN', quantity: 50, transaction_date: '2026-11-01T09:00:00Z', reason: 'Quarterly medical supply restocking', notes: 'Supplier SUP-102', user: 'Admin' },
  { transaction_id: 'TXN-908', product_id: 'PRD-HC-02', transaction_type: 'STOCK_IN', quantity: 60, transaction_date: '2026-10-25T11:00:00Z', reason: 'Purchase Order intake', notes: 'Verified calibration', user: 'Admin' },
  { transaction_id: 'TXN-909', product_id: 'PRD-HC-03', transaction_type: 'STOCK_IN', quantity: 200, transaction_date: '2026-11-02T13:30:00Z', reason: 'Bulk case restocking', notes: 'Pallet received', user: 'Logistics Clerk' },
  { transaction_id: 'TXN-910', product_id: 'PRD-HC-04', transaction_type: 'MANUAL_ADJUSTMENT', quantity: -5, transaction_date: '2026-11-18T16:00:00Z', reason: 'Expired battery pack disposal', notes: 'Scrapped per SOP-402', user: 'Safety Officer' },
  { transaction_id: 'TXN-911', product_id: 'PRD-GR-01', transaction_type: 'STOCK_IN', quantity: 120, transaction_date: '2026-10-30T07:45:00Z', reason: 'Harvest shipment intake', notes: 'Fresh crop roaster bags', user: 'Admin' },
  { transaction_id: 'TXN-912', product_id: 'PRD-GR-02', transaction_type: 'STOCK_IN', quantity: 60, transaction_date: '2026-11-01T10:15:00Z', reason: 'Pallet delivery', notes: 'Temperature recorded at 18C', user: 'Admin' },
  { transaction_id: 'TXN-913', product_id: 'PRD-GR-03', transaction_type: 'RETURN', quantity: 2, transaction_date: '2026-11-20T12:00:00Z', reason: 'Delivery packaging scuff', notes: 'Intact seal re-inspected', user: 'Admin' },
  { transaction_id: 'TXN-914', product_id: 'PRD-CL-01', transaction_type: 'STOCK_IN', quantity: 200, transaction_date: '2026-11-01T14:00:00Z', reason: 'Winter seasonal production run', notes: 'Direct from OmniCraft', user: 'Admin' },
  { transaction_id: 'TXN-915', product_id: 'PRD-CL-02', transaction_type: 'STOCK_OUT', quantity: 3, transaction_date: '2026-11-10T16:20:00Z', reason: 'Marketing sample dispatch', notes: 'Sent to outdoor media testers', user: 'Brand Team' },
  { transaction_id: 'TXN-916', product_id: 'PRD-HK-01', transaction_type: 'STOCK_IN', quantity: 35, transaction_date: '2026-11-05T08:30:00Z', reason: 'Cookware restock', notes: 'SUP-105 receipt', user: 'Admin' },
  { transaction_id: 'TXN-917', product_id: 'PRD-HK-02', transaction_type: 'STOCK_IN', quantity: 45, transaction_date: '2026-11-05T08:45:00Z', reason: 'Kettle restock', notes: 'Inspected plug types', user: 'Admin' },
  { transaction_id: 'TXN-918', product_id: 'PRD-OF-01', transaction_type: 'STOCK_IN', quantity: 20, transaction_date: '2026-11-08T11:00:00Z', reason: 'Office chair batch', notes: 'SUP-106 delivery', user: 'Admin' },
  { transaction_id: 'TXN-919', product_id: 'PRD-OF-02', transaction_type: 'STOCK_IN', quantity: 50, transaction_date: '2026-10-29T10:00:00Z', reason: 'Bulk paper replenishment', notes: 'Heavy shipment', user: 'Admin' },
  { transaction_id: 'TXN-920', product_id: 'PRD-PC-01', transaction_type: 'STOCK_IN', quantity: 300, transaction_date: '2026-11-02T09:00:00Z', reason: 'Sanitizer supply container', notes: 'Full drum verification', user: 'Admin' },
];

// 8 Purchase Orders across states
export const initialPurchaseOrders: PurchaseOrder[] = [
  {
    po_id: 'PO-2026-001',
    supplier_id: 'SUP-101',
    order_date: '2026-11-10',
    expected_delivery: '2026-11-18',
    status: 'Received',
    total_amount: 6749.85,
    notes: 'Q4 Monitor restocking. Completed & processed into inventory.',
  },
  {
    po_id: 'PO-2026-002',
    supplier_id: 'SUP-102',
    order_date: '2026-11-20',
    expected_delivery: '2026-11-30',
    status: 'Approved',
    total_amount: 1845.00,
    notes: 'Urgent restocking for Pulse Oximeters and BP Monitors.',
  },
  {
    po_id: 'PO-2026-003',
    supplier_id: 'SUP-107',
    order_date: '2026-11-22',
    expected_delivery: '2026-12-02',
    status: 'Ordered',
    total_amount: 5685.00,
    notes: 'Enterprise SSD restocking. Fast freight tracking #FDX-99881.',
  },
  {
    po_id: 'PO-2026-004',
    supplier_id: 'SUP-106',
    order_date: '2026-11-25',
    expected_delivery: '2026-12-05',
    status: 'Pending',
    total_amount: 1559.60,
    notes: 'Recycled copy paper restock to avert stockout.',
  },
  {
    po_id: 'PO-2026-005',
    supplier_id: 'SUP-104',
    order_date: '2026-11-26',
    expected_delivery: '2026-12-10',
    status: 'Draft',
    total_amount: 2670.00,
    notes: 'Winter apparel replenishment draft.',
  },
  {
    po_id: 'PO-2026-006',
    supplier_id: 'SUP-103',
    order_date: '2026-11-15',
    expected_delivery: '2026-11-24',
    status: 'Received',
    total_amount: 1350.00,
    notes: 'Ethiopian espresso beans bulk restock.',
  },
  {
    po_id: 'PO-2026-007',
    supplier_id: 'SUP-105',
    order_date: '2026-11-24',
    expected_delivery: '2026-12-04',
    status: 'Ordered',
    total_amount: 1712.50,
    notes: 'Precision Gooseneck Kettles batch.',
  },
  {
    po_id: 'PO-2026-008',
    supplier_id: 'SUP-101',
    order_date: '2026-11-27',
    expected_delivery: '2026-12-08',
    status: 'Pending',
    total_amount: 3899.70,
    notes: 'Emergency reorder for Wireless Noise-Canceling Headsets (0 stock).',
  },
];

export const initialPurchaseOrderItems: PurchaseOrderItem[] = [
  // PO-001
  { item_id: 'POI-101', po_id: 'PO-2026-001', product_id: 'PRD-EL-01', quantity: 15, unit_price: 449.99, subtotal: 6749.85 },
  // PO-002
  { item_id: 'POI-102', po_id: 'PO-2026-002', product_id: 'PRD-HC-02', quantity: 50, unit_price: 24.50, subtotal: 1225.00 },
  { item_id: 'POI-103', po_id: 'PO-2026-002', product_id: 'PRD-HC-01', quantity: 10, unit_price: 59.95, subtotal: 599.50 },
  // PO-003
  { item_id: 'POI-104', po_id: 'PO-2026-003', product_id: 'PRD-EL-02', quantity: 30, unit_price: 189.50, subtotal: 5685.00 },
  // PO-004
  { item_id: 'POI-105', po_id: 'PO-2026-004', product_id: 'PRD-OF-02', quantity: 40, unit_price: 38.99, subtotal: 1559.60 },
  // PO-005
  { item_id: 'POI-106', po_id: 'PO-2026-005', product_id: 'PRD-CL-02', quantity: 30, unit_price: 89.00, subtotal: 2670.00 },
  // PO-006
  { item_id: 'POI-107', po_id: 'PO-2026-006', product_id: 'PRD-GR-01', quantity: 60, unit_price: 22.50, subtotal: 1350.00 },
  // PO-007
  { item_id: 'POI-108', po_id: 'PO-2026-007', product_id: 'PRD-HK-02', quantity: 25, unit_price: 68.50, subtotal: 1712.50 },
  // PO-008
  { item_id: 'POI-109', po_id: 'PO-2026-008', product_id: 'PRD-EL-03', quantity: 30, unit_price: 129.99, subtotal: 3899.70 },
];

export const initialForecasts: Forecast[] = [
  {
    forecast_id: 'FC-801',
    product_id: 'PRD-EL-01',
    forecast_period: '30_DAYS',
    historical_period: 'Last 30 Days',
    predicted_demand: 14,
    daily_average: 0.47,
    historical_sales_sum: 14,
    current_stock: 42,
    stock_shortage: 0,
    confidence_score: 94.5,
    generated_at: '2026-11-27T08:00:00Z',
  },
  {
    forecast_id: 'FC-802',
    product_id: 'PRD-EL-02',
    forecast_period: '30_DAYS',
    historical_period: 'Last 30 Days',
    predicted_demand: 40,
    daily_average: 1.33,
    historical_sales_sum: 40,
    current_stock: 12,
    stock_shortage: 28,
    confidence_score: 92.0,
    generated_at: '2026-11-27T08:15:00Z',
  },
  {
    forecast_id: 'FC-803',
    product_id: 'PRD-EL-03',
    forecast_period: '30_DAYS',
    historical_period: 'Last 30 Days',
    predicted_demand: 30,
    daily_average: 1.00,
    historical_sales_sum: 30,
    current_stock: 0,
    stock_shortage: 30,
    confidence_score: 96.0,
    generated_at: '2026-11-27T08:30:00Z',
  },
  {
    forecast_id: 'FC-804',
    product_id: 'PRD-HC-02',
    forecast_period: '30_DAYS',
    historical_period: 'Last 30 Days',
    predicted_demand: 45,
    daily_average: 1.50,
    historical_sales_sum: 45,
    current_stock: 18,
    stock_shortage: 27,
    confidence_score: 91.5,
    generated_at: '2026-11-27T08:45:00Z',
  },
  {
    forecast_id: 'FC-805',
    product_id: 'PRD-OF-02',
    forecast_period: '30_DAYS',
    historical_period: 'Last 30 Days',
    predicted_demand: 50,
    daily_average: 1.67,
    historical_sales_sum: 50,
    current_stock: 0,
    stock_shortage: 50,
    confidence_score: 95.0,
    generated_at: '2026-11-27T09:00:00Z',
  },
];

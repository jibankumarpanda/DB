import reflex as rx
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
from sqlmodel import Session, select

from backend.models import (
    Product,
    Supplier,
    Inventory,
    Sale,
    InventoryTransaction,
    Forecast,
    PurchaseOrder,
    PurchaseOrderItem,
)
from backend.database import (
    engine,
    init_db,
    reset_database,
    get_database_stats,
    get_table_schemas,
)
from backend.forecasting import compute_forecast
from backend.reorder import compute_reorder_recommendations


class AppState(rx.State):
    """Reflex reactive state managing database transactions and UI bindings."""

    # Navigation
    current_view: str = "dashboard"
    global_search: str = ""

    # Toast Notifications
    toast_title: str = ""
    toast_message: str = ""
    toast_type: str = "info"  # success, error, warning, info
    toast_open: bool = False

    # Datasets
    products: List[Dict[str, Any]] = []
    suppliers: List[Dict[str, Any]] = []
    inventory: List[Dict[str, Any]] = []
    sales: List[Dict[str, Any]] = []
    transactions: List[Dict[str, Any]] = []
    purchase_orders: List[Dict[str, Any]] = []
    purchase_order_items: List[Dict[str, Any]] = []
    forecasts: List[Dict[str, Any]] = []
    recommendations: List[Dict[str, Any]] = []
    recent_transactions: List[Dict[str, Any]] = []
    recent_recommendations: List[Dict[str, Any]] = []
    db_stats: Dict[str, Any] = {}
    table_schemas: List[Dict[str, Any]] = []

    # KPI Summaries
    total_products_count: int = 0
    total_stock_units: int = 0
    inventory_valuation: float = 0.0
    total_sales_revenue: float = 0.0
    low_stock_count: int = 0
    critical_stock_count: int = 0
    pending_pos_count: int = 0
    total_forecast_units: int = 0

    # Modal dialog states
    is_add_product_open: bool = False
    is_edit_product_open: bool = False
    is_stock_modal_open: bool = False
    is_sale_modal_open: bool = False
    is_create_po_open: bool = False
    is_add_supplier_open: bool = False
    is_reset_confirm_open: bool = False

    # Form Fields: Product
    form_product_id: str = ""
    form_product_name: str = ""
    form_category: str = "Electronics"
    form_description: str = ""
    form_unit_price: float = 19.99
    form_initial_stock: int = 25
    form_reorder_level: int = 15
    form_supplier_id: str = "SUP-101"

    # Form Fields: Stock Operation
    stock_op_product_id: str = "PRD-EL-01"
    stock_op_type: str = "STOCK_IN"
    stock_op_quantity: int = 10
    stock_op_reason: str = "Routine warehouse replenishment"
    stock_op_notes: str = ""

    # Form Fields: Sale
    sale_form_product_id: str = "PRD-EL-01"
    sale_form_quantity: int = 1

    # Form Fields: Forecasting
    fc_product_id: str = "PRD-EL-01"
    fc_period: str = "30_DAYS"
    fc_lookback: int = 30
    fc_error: str = ""

    # Form Fields: PO
    po_supplier_id: str = "SUP-101"
    po_delivery_date: str = "2026-12-10"
    po_item_product_id: str = "PRD-EL-01"
    po_item_quantity: int = 20
    po_notes: str = ""

    # Form Fields: Supplier
    sup_id: str = ""
    sup_name: str = ""
    sup_contact: str = ""
    sup_email: str = ""
    sup_phone: str = ""
    sup_address: str = ""

    # Filters
    product_category_filter: str = "ALL"
    product_status_filter: str = "ALL"
    inventory_type_filter: str = "ALL"
    po_status_filter: str = "ALL"
    reorder_priority_filter: str = "ALL"
    report_type: str = "INVENTORY"
    db_selected_table: str = "products"

    def set_view(self, view: str):
        self.current_view = view

    def set_global_search(self, value: str):
        self.global_search = value

    def set_product_category_filter(self, value: str):
        self.product_category_filter = value

    def set_product_status_filter(self, value: str):
        self.product_status_filter = value

    def set_inventory_type_filter(self, value: str):
        self.inventory_type_filter = value

    def set_po_status_filter(self, value: str):
        self.po_status_filter = value

    def set_reorder_priority_filter(self, value: str):
        self.reorder_priority_filter = value

    def set_report_type(self, value: str):
        self.report_type = value

    def set_db_selected_table(self, value: str):
        self.db_selected_table = value

    def set_form_product_id(self, value: str):
        self.form_product_id = value

    def set_form_product_name(self, value: str):
        self.form_product_name = value

    def set_form_category(self, value: str):
        self.form_category = value

    def set_form_description(self, value: str):
        self.form_description = value

    def set_form_unit_price(self, value: str):
        try:
            self.form_unit_price = float(value)
        except (ValueError, TypeError):
            self.form_unit_price = 0.0

    def set_form_initial_stock(self, value: str):
        try:
            self.form_initial_stock = int(value)
        except (ValueError, TypeError):
            self.form_initial_stock = 0

    def set_form_reorder_level(self, value: str):
        try:
            self.form_reorder_level = int(value)
        except (ValueError, TypeError):
            self.form_reorder_level = 0

    def set_form_supplier_id(self, value: str):
        self.form_supplier_id = value

    def set_stock_op_product_id(self, value: str):
        self.stock_op_product_id = value

    def set_stock_op_type(self, value: str):
        self.stock_op_type = value

    def set_stock_op_quantity(self, value: str):
        try:
            self.stock_op_quantity = int(value)
        except (ValueError, TypeError):
            self.stock_op_quantity = 0

    def set_stock_op_reason(self, value: str):
        self.stock_op_reason = value

    def set_stock_op_notes(self, value: str):
        self.stock_op_notes = value

    def set_sale_form_product_id(self, value: str):
        self.sale_form_product_id = value

    def set_sale_form_quantity(self, value: str):
        try:
            self.sale_form_quantity = int(value)
        except (ValueError, TypeError):
            self.sale_form_quantity = 1

    def set_fc_product_id(self, value: str):
        self.fc_product_id = value

    def set_fc_period(self, value: str):
        self.fc_period = value

    def set_fc_lookback(self, value: str):
        try:
            self.fc_lookback = int(value)
        except (ValueError, TypeError):
            self.fc_lookback = 30

    def set_po_supplier_id(self, value: str):
        self.po_supplier_id = value

    def set_po_delivery_date(self, value: str):
        self.po_delivery_date = value

    def set_po_item_product_id(self, value: str):
        self.po_item_product_id = value

    def set_po_item_quantity(self, value: str):
        try:
            self.po_item_quantity = int(value)
        except (ValueError, TypeError):
            self.po_item_quantity = 1

    def set_po_notes(self, value: str):
        self.po_notes = value

    def set_sup_id(self, value: str):
        self.sup_id = value

    def set_sup_name(self, value: str):
        self.sup_name = value

    def set_sup_contact(self, value: str):
        self.sup_contact = value

    def set_sup_email(self, value: str):
        self.sup_email = value

    def set_sup_phone(self, value: str):
        self.sup_phone = value

    def set_sup_address(self, value: str):
        self.sup_address = value

    def notify(self, title: str, message: str = "", type_: str = "info"):
        self.toast_title = title
        self.toast_message = message
        self.toast_type = type_
        self.toast_open = True

    def close_toast(self):
        self.toast_open = False

    def on_load(self):
        """Initializes database and loads all live data."""
        init_db()
        self.refresh_all_data()

    def refresh_all_data(self):
        """Pulls fresh data from SQLite into state."""
        with Session(engine) as session:
            prods = session.exec(select(Product)).all()
            supps = session.exec(select(Supplier)).all()
            invs = session.exec(select(Inventory)).all()
            sales_rows = session.exec(select(Sale).order_by(Sale.sale_date.desc())).all()
            txns = session.exec(select(InventoryTransaction).order_by(InventoryTransaction.transaction_date.desc())).all()
            recent_txn_rows = session.exec(select(InventoryTransaction).order_by(InventoryTransaction.transaction_date.desc()).limit(6)).all()
            pos = session.exec(select(PurchaseOrder).order_by(PurchaseOrder.order_date.desc())).all()
            pois = session.exec(select(PurchaseOrderItem)).all()
            fcs = session.exec(select(Forecast).order_by(Forecast.generated_at.desc())).all()

            inv_dict = {i.product_id: i.current_stock for i in invs}
            supp_dict = {s.supplier_id: s.supplier_name for s in supps}

            self.products = [
                {
                    "product_id": p.product_id,
                    "product_name": p.product_name,
                    "category": p.category,
                    "description": p.description or "",
                    "unit_price": p.unit_price,
                    "reorder_level": p.reorder_level,
                    "supplier_id": p.supplier_id,
                    "supplier_name": supp_dict.get(p.supplier_id, p.supplier_id),
                    "current_stock": inv_dict.get(p.product_id, 0),
                    "status": (
                        "OUT_OF_STOCK"
                        if inv_dict.get(p.product_id, 0) == 0
                        else "CRITICAL"
                        if inv_dict.get(p.product_id, 0) <= p.reorder_level
                        else "LOW"
                        if inv_dict.get(p.product_id, 0) <= p.reorder_level * 1.5
                        else "HEALTHY"
                    ),
                    "created_at": p.created_at,
                }
                for p in prods
            ]

            self.suppliers = [
                {
                    "supplier_id": s.supplier_id,
                    "supplier_name": s.supplier_name,
                    "contact_person": s.contact_person,
                    "email": s.email,
                    "phone": s.phone,
                    "address": s.address,
                    "notes": s.notes or "",
                    "product_count": sum(1 for p in prods if p.supplier_id == s.supplier_id),
                }
                for s in supps
            ]

            self.inventory = [
                {
                    "inventory_id": i.inventory_id,
                    "product_id": i.product_id,
                    "product_name": next((p.product_name for p in prods if p.product_id == i.product_id), i.product_id),
                    "current_stock": i.current_stock,
                    "reorder_level": next((p.reorder_level for p in prods if p.product_id == i.product_id), 10),
                    "last_updated": i.last_updated,
                }
                for i in invs
            ]

            self.sales = [
                {
                    "sale_id": s.sale_id,
                    "product_id": s.product_id,
                    "product_name": next((p.product_name for p in prods if p.product_id == s.product_id), s.product_id),
                    "quantity_sold": s.quantity_sold,
                    "unit_price": s.unit_price,
                    "total_amount": s.total_amount,
                    "sale_date": s.sale_date,
                }
                for s in sales_rows
            ]

            self.transactions = [
                {
                    "transaction_id": t.transaction_id,
                    "product_id": t.product_id,
                    "product_name": next((p.product_name for p in prods if p.product_id == t.product_id), t.product_id),
                    "transaction_type": t.transaction_type,
                    "quantity": t.quantity,
                    "transaction_date": t.transaction_date,
                    "reason": t.reason,
                    "notes": t.notes or "",
                    "user": t.user,
                }
                for t in txns
            ]

            # Direct database-level LIMIT 6 query for dashboard ledger
            self.recent_transactions = [
                {
                    "transaction_id": t.transaction_id,
                    "product_id": t.product_id,
                    "product_name": next((p.product_name for p in prods if p.product_id == t.product_id), t.product_id),
                    "transaction_type": t.transaction_type,
                    "quantity": t.quantity,
                    "transaction_date": t.transaction_date,
                    "reason": t.reason,
                    "notes": t.notes or "",
                    "user": t.user,
                }
                for t in recent_txn_rows
            ]

            self.purchase_orders = [
                {
                    "po_id": po.po_id,
                    "supplier_id": po.supplier_id,
                    "supplier_name": supp_dict.get(po.supplier_id, po.supplier_id),
                    "order_date": po.order_date,
                    "expected_delivery": po.expected_delivery,
                    "status": po.status,
                    "total_amount": po.total_amount,
                    "notes": po.notes or "",
                }
                for po in pos
            ]

            self.purchase_order_items = [
                {
                    "item_id": poi.item_id,
                    "po_id": poi.po_id,
                    "product_id": poi.product_id,
                    "quantity": poi.quantity,
                    "unit_price": poi.unit_price,
                    "subtotal": poi.subtotal,
                }
                for poi in pois
            ]

            self.forecasts = [
                {
                    "forecast_id": f.forecast_id,
                    "product_id": f.product_id,
                    "product_name": next((p.product_name for p in prods if p.product_id == f.product_id), f.product_id),
                    "forecast_period": f.forecast_period,
                    "historical_period": f.historical_period,
                    "predicted_demand": f.predicted_demand,
                    "daily_average": f.daily_average,
                    "confidence_score": f.confidence_score,
                    "generated_at": f.generated_at,
                }
                for f in fcs
            ]

            self.recommendations = compute_reorder_recommendations()
            self.db_stats = get_database_stats()
            self.table_schemas = get_table_schemas()

            # Recompute KPIs
            self.total_products_count = len(self.products)
            self.total_stock_units = sum(p["current_stock"] for p in self.products)
            self.inventory_valuation = round(sum(p["current_stock"] * p["unit_price"] for p in self.products), 2)
            self.total_sales_revenue = round(sum(s["total_amount"] for s in self.sales), 2)
            self.low_stock_count = sum(1 for p in self.products if p["status"] == "LOW")
            self.critical_stock_count = sum(1 for p in self.products if p["status"] in ["CRITICAL", "OUT_OF_STOCK"])
            self.pending_pos_count = sum(1 for po in self.purchase_orders if po["status"] in ["Pending", "Draft"])
            self.total_forecast_units = sum(f["predicted_demand"] for f in self.forecasts)
            self.recent_recommendations = self.recommendations[:4]

    # ==========================================
    # PRODUCT CRUD OPERATIONS
    # ==========================================
    def add_product(self):
        p_id = self.form_product_id.strip()
        name = self.form_product_name.strip()
        if not p_id or not name:
            self.notify("Validation Error", "Product ID and Name are required.", "error")
            return

        with Session(engine) as session:
            if session.exec(select(Product).where(Product.product_id == p_id)).first():
                self.notify("Duplicate ID", f"Product ID '{p_id}' already exists in database.", "error")
                return

            now_iso = datetime.utcnow().isoformat()
            prod = Product(
                product_id=p_id,
                product_name=name,
                category=self.form_category,
                description=self.form_description,
                unit_price=float(self.form_unit_price),
                reorder_level=int(self.form_reorder_level),
                supplier_id=self.form_supplier_id,
                created_at=now_iso,
                updated_at=now_iso,
            )
            session.add(prod)

            inv = Inventory(
                inventory_id=f"INV-{p_id[-5:]}",
                product_id=p_id,
                current_stock=int(self.form_initial_stock),
                last_updated=now_iso,
            )
            session.add(inv)

            if int(self.form_initial_stock) > 0:
                txn = InventoryTransaction(
                    transaction_id=f"TXN-{uuid.uuid4().hex[:8].upper()}",
                    product_id=p_id,
                    transaction_type="STOCK_IN",
                    quantity=int(self.form_initial_stock),
                    transaction_date=now_iso,
                    reason="Initial stock load",
                    user="Administrator",
                )
                session.add(txn)

            session.commit()

        self.is_add_product_open = False
        self.refresh_all_data()
        self.notify("Product Created", f"Successfully registered product {name} ({p_id}).", "success")

    def delete_product(self, product_id: str):
        with Session(engine) as session:
            # Check sales foreign key
            if session.exec(select(Sale).where(Sale.product_id == product_id)).first():
                self.notify("Referential Constraint", "Cannot delete: Historical sales records reference this product.", "error")
                return

            prod = session.exec(select(Product).where(Product.product_id == product_id)).first()
            if prod:
                # Remove inventory
                inv = session.exec(select(Inventory).where(Inventory.product_id == product_id)).first()
                if inv:
                    session.delete(inv)
                session.delete(prod)
                session.commit()

        self.refresh_all_data()
        self.notify("Product Removed", f"Purged product {product_id} and related inventory balance.", "success")

    # ==========================================
    # INVENTORY OPERATIONS
    # ==========================================
    def execute_stock_operation(self):
        p_id = self.stock_op_product_id
        qty = int(self.stock_op_quantity)
        op = self.stock_op_type
        reason = self.stock_op_reason.strip() or "Warehouse operation"

        if op != "MANUAL_ADJUSTMENT" and qty <= 0:
            self.notify("Validation Error", "Quantity must be greater than zero.", "error")
            return
        if op == "MANUAL_ADJUSTMENT" and qty == 0:
            self.notify("Validation Error", "Adjustment delta cannot be zero.", "error")
            return

        with Session(engine) as session:
            inv = session.exec(select(Inventory).where(Inventory.product_id == p_id)).first()
            if not inv:
                self.notify("Error", f"Inventory record for {p_id} not found.", "error")
                return

            curr = inv.current_stock
            if op in ["STOCK_IN", "RETURN", "PO_RECEIPT"]:
                new_stock = curr + qty
                txn_qty = qty
            elif op in ["STOCK_OUT", "SALE_DEDUCTION"]:
                if curr < qty:
                    self.notify("Insufficient Stock", f"Stock is {curr}, requested reduction is {qty}.", "error")
                    return
                new_stock = curr - qty
                txn_qty = -qty
            else:  # MANUAL_ADJUSTMENT
                new_stock = curr + qty
                if new_stock < 0:
                    self.notify("Invariant Error", "Adjustment would produce negative stock.", "error")
                    return
                txn_qty = qty

            now_iso = datetime.utcnow().isoformat()
            inv.current_stock = new_stock
            inv.last_updated = now_iso

            txn = InventoryTransaction(
                transaction_id=f"TXN-{uuid.uuid4().hex[:8].upper()}",
                product_id=p_id,
                transaction_type=op,
                quantity=txn_qty,
                transaction_date=now_iso,
                reason=reason,
                notes=self.stock_op_notes,
                user="Administrator",
            )
            session.add(txn)
            session.commit()

        self.is_stock_modal_open = False
        self.refresh_all_data()
        self.notify("Stock Updated", f"{op.replace('_', ' ')} applied: {qty} units on {p_id}.", "success")

    # ==========================================
    # SALES MANAGEMENT
    # ==========================================
    def commit_sale(self):
        p_id = self.sale_form_product_id
        qty = int(self.sale_form_quantity)

        if qty <= 0:
            self.notify("Invalid Quantity", "Quantity sold must be greater than zero.", "error")
            return

        with Session(engine) as session:
            prod = session.exec(select(Product).where(Product.product_id == p_id)).first()
            inv = session.exec(select(Inventory).where(Inventory.product_id == p_id)).first()

            if not prod or not inv:
                self.notify("Error", "Product or Inventory not found.", "error")
                return

            if inv.current_stock < qty:
                self.notify("Insufficient Inventory", f"Available stock is {inv.current_stock}, cannot sell {qty}.", "error")
                return

            total_amount = round(qty * prod.unit_price, 2)
            sale_id = f"SAL-{uuid.uuid4().hex[:8].upper()}"
            now_iso = datetime.utcnow().isoformat()

            # Atomic transaction
            inv.current_stock -= qty
            inv.last_updated = now_iso

            sale = Sale(
                sale_id=sale_id,
                product_id=p_id,
                quantity_sold=qty,
                unit_price=prod.unit_price,
                total_amount=total_amount,
                sale_date=now_iso,
            )
            session.add(sale)

            txn = InventoryTransaction(
                transaction_id=f"TXN-{sale_id}",
                product_id=p_id,
                transaction_type="SALE_DEDUCTION",
                quantity=-qty,
                transaction_date=now_iso,
                reason=f"Customer Sale #{sale_id}",
                notes=f"Sold {qty} units @ ${prod.unit_price:.2f}",
                user="Cashier",
            )
            session.add(txn)
            session.commit()

        self.is_sale_modal_open = False
        self.refresh_all_data()
        self.notify("Sale Logged", f"Invoice #{sale_id} issued for ${total_amount:.2f}.", "success")

    # ==========================================
    # DEMAND FORECASTING
    # ==========================================
    def run_forecast(self):
        self.fc_error = ""
        res = compute_forecast(self.fc_product_id, self.fc_period, int(self.fc_lookback))
        if not res["success"]:
            self.fc_error = res["error"]
            self.notify("Forecast Notice", res["error"], "warning")
            return

        self.refresh_all_data()
        self.notify("Forecast Generated", f"Predicted {res['predicted_demand']} units for {res['product_name']}.", "success")

    # ==========================================
    # PURCHASE ORDERS
    # ==========================================
    def submit_po(self):
        with Session(engine) as session:
            prod = session.exec(select(Product).where(Product.product_id == self.po_item_product_id)).first()
            if not prod:
                self.notify("Error", "Product not found.", "error")
                return

            qty = int(self.po_item_quantity)
            subtotal = round(qty * prod.unit_price, 2)
            po_id = f"PO-2026-{uuid.uuid4().hex[:6].upper()}"

            po = PurchaseOrder(
                po_id=po_id,
                supplier_id=self.po_supplier_id,
                order_date=datetime.utcnow().strftime("%Y-%m-%d"),
                expected_delivery=self.po_delivery_date,
                status="Pending",
                total_amount=subtotal,
                notes=self.po_notes,
            )
            session.add(po)

            poi = PurchaseOrderItem(
                item_id=f"POI-{po_id[-3:]}-1",
                po_id=po_id,
                product_id=self.po_item_product_id,
                quantity=qty,
                unit_price=prod.unit_price,
                subtotal=subtotal,
            )
            session.add(poi)
            session.commit()

        self.is_create_po_open = False
        self.refresh_all_data()
        self.notify("Purchase Order Created", f"PO {po_id} transmitted for authorization.", "success")

    def update_po_status(self, po_id: str, new_status: str):
        with Session(engine) as session:
            po = session.exec(select(PurchaseOrder).where(PurchaseOrder.po_id == po_id)).first()
            if not po:
                return

            old_status = po.status
            if old_status == new_status:
                return

            if old_status == "Received" and new_status != "Received":
                self.notify("Immutable Order", "Cannot modify status of already received order.", "error")
                return

            # When marking Received: replenish stock
            if new_status == "Received" and old_status != "Received":
                items = session.exec(select(PurchaseOrderItem).where(PurchaseOrderItem.po_id == po_id)).all()
                now_iso = datetime.utcnow().isoformat()

                for item in items:
                    inv = session.exec(select(Inventory).where(Inventory.product_id == item.product_id)).first()
                    if inv:
                        inv.current_stock += item.quantity
                        inv.last_updated = now_iso

                    txn = InventoryTransaction(
                        transaction_id=f"TXN-PO-{uuid.uuid4().hex[:8].upper()}",
                        product_id=item.product_id,
                        transaction_type="PO_RECEIPT",
                        quantity=item.quantity,
                        transaction_date=now_iso,
                        reason=f"Receipt of PO {po_id}",
                        notes="Supplier intake",
                        user="Procurement Clerk",
                    )
                    session.add(txn)

            po.status = new_status
            session.commit()

        self.refresh_all_data()
        self.notify("Order Updated", f"PO {po_id} transitioned to {new_status}.", "info")

    # ==========================================
    # SUPPLIERS
    # ==========================================
    def add_supplier(self):
        s_id = self.sup_id.strip()
        name = self.sup_name.strip()
        if not s_id or not name:
            self.notify("Validation Error", "Supplier ID and Name are required.", "error")
            return

        with Session(engine) as session:
            if session.exec(select(Supplier).where(Supplier.supplier_id == s_id)).first():
                self.notify("Duplicate ID", f"Supplier ID '{s_id}' already exists.", "error")
                return

            sup = Supplier(
                supplier_id=s_id,
                supplier_name=name,
                contact_person=self.sup_contact,
                email=self.sup_email,
                phone=self.sup_phone,
                address=self.sup_address,
                created_at=datetime.utcnow().isoformat(),
            )
            session.add(sup)
            session.commit()

        self.is_add_supplier_open = False
        self.refresh_all_data()
        self.notify("Supplier Enrolled", f"Vendor {name} recorded in directory.", "success")

    def delete_supplier(self, supplier_id: str):
        with Session(engine) as session:
            if session.exec(select(Product).where(Product.supplier_id == supplier_id)).first():
                self.notify("Referential Constraint", "Cannot delete supplier: Existing catalog products reference this vendor.", "error")
                return

            sup = session.exec(select(Supplier).where(Supplier.supplier_id == supplier_id)).first()
            if sup:
                session.delete(sup)
                session.commit()

        self.refresh_all_data()
        self.notify("Supplier Purged", f"Removed supplier {supplier_id}.", "success")

    # ==========================================
    # SETTINGS & DATABASE RESET
    # ==========================================
    def reset_to_seed(self):
        reset_database()
        self.is_reset_confirm_open = False
        self.refresh_all_data()
        self.notify("Database Reset Complete", "Purged current data and re-loaded 22 products, 8 suppliers, and baseline sales.", "success")

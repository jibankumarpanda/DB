import os
from typing import List, Dict, Any
from sqlmodel import SQLModel, create_engine, Session, select
from datetime import datetime

from .models import (
    Supplier,
    Product,
    Inventory,
    Sale,
    InventoryTransaction,
    Forecast,
    PurchaseOrder,
    PurchaseOrderItem,
)
from .seed_data import (
    SEED_SUPPLIERS,
    SEED_PRODUCTS,
    SEED_SALES,
    SEED_PURCHASE_ORDERS,
    SEED_FORECASTS,
)

DB_PATH = os.getenv("DB_PATH", "inventory.db")
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_PATH}")

# shortcut: SQLite with check_same_thread=False is ideal for prototype and desktop load; upgrade to PostgreSQL with connection pooling when multi-user concurrent write throughput exceeds 50 req/s.
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


def get_session() -> Session:
    return Session(engine)


def init_db():
    """Initializes tables and seeds data if empty."""
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        # Check if already seeded
        existing_products = session.exec(select(Product)).first()
        if existing_products is None:
            seed_database(session)


def seed_database(session: Session):
    """Populates initial realistic demo dataset into SQLite."""
    # 1. Suppliers
    for s_data in SEED_SUPPLIERS:
        session.add(Supplier(**s_data))
    session.commit()

    # 2. Products and Inventory
    now_iso = datetime.utcnow().isoformat()
    for p_data in SEED_PRODUCTS:
        p_copy = dict(p_data)
        stock = p_copy.pop("stock", 0)
        prod = Product(**p_copy, created_at=now_iso, updated_at=now_iso)
        session.add(prod)

        inv = Inventory(
            inventory_id=f"INV-{prod.product_id[-5:]}",
            product_id=prod.product_id,
            current_stock=stock,
            last_updated=now_iso,
        )
        session.add(inv)

        if stock > 0:
            txn = InventoryTransaction(
                transaction_id=f"TXN-INIT-{prod.product_id[-5:]}",
                product_id=prod.product_id,
                transaction_type="STOCK_IN",
                quantity=stock,
                transaction_date=now_iso,
                reason="Initial baseline stock initialization",
                notes="Catalog creation load",
                user="System Admin",
            )
            session.add(txn)
    session.commit()

    # 3. Sales
    for s_data in SEED_SALES:
        session.add(Sale(**s_data))
        # Log corresponding transaction
        session.add(
            InventoryTransaction(
                transaction_id=f"TXN-{s_data['sale_id']}",
                product_id=s_data["product_id"],
                transaction_type="SALE_DEDUCTION",
                quantity=-s_data["quantity_sold"],
                transaction_date=s_data["sale_date"],
                reason=f"Customer Sale #{s_data['sale_id']}",
                notes=f"Sold {s_data['quantity_sold']} units @ ${s_data['unit_price']:.2f}",
                user="Cashier",
            )
        )
    session.commit()

    # 4. Purchase Orders & Items
    for po_data in SEED_PURCHASE_ORDERS:
        po_copy = dict(po_data)
        items = po_copy.pop("items", [])
        po = PurchaseOrder(**po_copy)
        session.add(po)
        session.commit()

        for idx, item in enumerate(items):
            poi = PurchaseOrderItem(
                item_id=f"POI-{po.po_id[-3:]}-{idx+1}",
                po_id=po.po_id,
                product_id=item["product_id"],
                quantity=item["quantity"],
                unit_price=item["unit_price"],
                subtotal=item["subtotal"],
            )
            session.add(poi)
    session.commit()

    # 5. Forecasts
    for f_data in SEED_FORECASTS:
        session.add(Forecast(**f_data))
    session.commit()


def reset_database():
    """Drops and re-creates all tables with seed data."""
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        seed_database(session)


def get_database_stats() -> Dict[str, Any]:
    with Session(engine) as session:
        total_products = len(session.exec(select(Product)).all())
        total_suppliers = len(session.exec(select(Supplier)).all())
        total_inventory = len(session.exec(select(Inventory)).all())
        total_sales = len(session.exec(select(Sale)).all())
        total_txns = len(session.exec(select(InventoryTransaction)).all())
        total_forecasts = len(session.exec(select(Forecast)).all())
        total_pos = len(session.exec(select(PurchaseOrder)).all())
        total_po_items = len(session.exec(select(PurchaseOrderItem)).all())

        return {
            "total_tables": 8,
            "total_records": (
                total_products
                + total_suppliers
                + total_inventory
                + total_sales
                + total_txns
                + total_forecasts
                + total_pos
                + total_po_items
            ),
            "total_products": total_products,
            "total_suppliers": total_suppliers,
            "total_sales": total_sales,
            "total_transactions": total_txns,
            "total_purchase_orders": total_pos,
            "total_forecasts": total_forecasts,
        }


def get_table_schemas() -> List[Dict[str, Any]]:
    """Returns database schema information for the Database Explorer."""
    schemas = [
        {
            "tableName": "products",
            "description": "Catalog master table storing specifications, unit prices, categories, and thresholds.",
            "columns": [
                {"name": "product_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "product_name", "type": "VARCHAR(255)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "category", "type": "VARCHAR(100)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "General", "fkTarget": "None"},
                {"name": "description", "type": "TEXT", "isPK": False, "isFK": False, "nullable": True, "defaultValue": "NULL", "fkTarget": "None"},
                {"name": "unit_price", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
                {"name": "reorder_level", "type": "INTEGER", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "10", "fkTarget": "None"},
                {"name": "supplier_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "suppliers(supplier_id)"},
                {"name": "created_at", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
                {"name": "updated_at", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "suppliers",
            "description": "Authorized vendor directory with points of contact, email channels, and addresses.",
            "columns": [
                {"name": "supplier_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "supplier_name", "type": "VARCHAR(255)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "contact_person", "type": "VARCHAR(150)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "email", "type": "VARCHAR(150)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "phone", "type": "VARCHAR(50)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "address", "type": "TEXT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "created_at", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "inventory",
            "description": "Real-time stock ledger maintaining 1:1 balance mapping with products.",
            "columns": [
                {"name": "inventory_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "product_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "products(product_id)"},
                {"name": "current_stock", "type": "INTEGER", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0", "fkTarget": "None"},
                {"name": "last_updated", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "sales",
            "description": "Outbound sales invoices tracking quantities sold, unit prices, and revenue.",
            "columns": [
                {"name": "sale_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "product_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "products(product_id)"},
                {"name": "quantity_sold", "type": "INTEGER", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "1", "fkTarget": "None"},
                {"name": "unit_price", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
                {"name": "total_amount", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
                {"name": "sale_date", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "inventory_transactions",
            "description": "Audited transaction history of all stock additions, deductions, adjustments, and receipts.",
            "columns": [
                {"name": "transaction_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "product_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "products(product_id)"},
                {"name": "transaction_type", "type": "VARCHAR(50)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "STOCK_IN", "fkTarget": "None"},
                {"name": "quantity", "type": "INTEGER", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0", "fkTarget": "None"},
                {"name": "transaction_date", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
                {"name": "reason", "type": "VARCHAR(255)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "notes", "type": "TEXT", "isPK": False, "isFK": False, "nullable": True, "defaultValue": "NULL", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "forecasts",
            "description": "Calculated demand forecasts generated from moving-average historical velocities.",
            "columns": [
                {"name": "forecast_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "product_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "products(product_id)"},
                {"name": "forecast_period", "type": "VARCHAR(30)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "30_DAYS", "fkTarget": "None"},
                {"name": "historical_period", "type": "VARCHAR(50)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "Last 30 Days", "fkTarget": "None"},
                {"name": "predicted_demand", "type": "INTEGER", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0", "fkTarget": "None"},
                {"name": "daily_average", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
                {"name": "confidence_score", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "90.0", "fkTarget": "None"},
                {"name": "generated_at", "type": "TIMESTAMP", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_TIMESTAMP", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "purchase_orders",
            "description": "Procurement orders issued to external suppliers with delivery schedules and statuses.",
            "columns": [
                {"name": "po_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "supplier_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "suppliers(supplier_id)"},
                {"name": "order_date", "type": "DATE", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "CURRENT_DATE", "fkTarget": "None"},
                {"name": "expected_delivery", "type": "DATE", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "status", "type": "VARCHAR(30)", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "Pending", "fkTarget": "None"},
                {"name": "total_amount", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
            ],
        },
        {
            "tableName": "purchase_order_items",
            "description": "Itemized line items belonging to a purchase order requisition.",
            "columns": [
                {"name": "item_id", "type": "VARCHAR(32)", "isPK": True, "isFK": False, "nullable": False, "defaultValue": "None", "fkTarget": "None"},
                {"name": "po_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "purchase_orders(po_id)"},
                {"name": "product_id", "type": "VARCHAR(32)", "isPK": False, "isFK": True, "nullable": False, "defaultValue": "None", "fkTarget": "products(product_id)"},
                {"name": "quantity", "type": "INTEGER", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "1", "fkTarget": "None"},
                {"name": "unit_price", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
                {"name": "subtotal", "type": "FLOAT", "isPK": False, "isFK": False, "nullable": False, "defaultValue": "0.0", "fkTarget": "None"},
            ],
        },
    ]
    for s in schemas:
        s["column_count"] = len(s["columns"])
    return schemas

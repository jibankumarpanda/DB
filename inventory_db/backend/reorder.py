import math
from datetime import datetime, timedelta
from typing import List, Dict, Any
from sqlmodel import Session, select
from .models import Product, Supplier, Inventory, Sale, PurchaseOrder, PurchaseOrderItem
from .database import engine

def compute_reorder_recommendations(lead_time_days: int = 7) -> List[Dict[str, Any]]:
    """Calculates restock requirements across catalog products."""
    results = []
    priority_order = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "NORMAL": 1}

    with Session(engine) as session:
        products = session.exec(select(Product)).all()
        suppliers_map = {s.supplier_id: s.supplier_name for s in session.exec(select(Supplier)).all()}
        inventory_map = {i.product_id: i.current_stock for i in session.exec(select(Inventory)).all()}

        # Open POs check
        open_pos = session.exec(select(PurchaseOrder).where(PurchaseOrder.status.in_(["Pending", "Approved", "Ordered"]))).all()
        open_po_ids = [po.po_id for po in open_pos]
        ordered_products = set(
            poi.product_id for poi in session.exec(
                select(PurchaseOrderItem).where(PurchaseOrderItem.po_id.in_(open_po_ids))
            ).all()
        )

        cutoff_date = (datetime.utcnow() - timedelta(days=30)).isoformat()

        for p in products:
            current_stock = inventory_map.get(p.product_id, 0)
            supplier_name = suppliers_map.get(p.supplier_id, "Unknown Supplier")

            # 30-day sales velocity
            recent_sales = session.exec(
                select(Sale).where(Sale.product_id == p.product_id, Sale.sale_date >= cutoff_date)
            ).all()
            total_sold = sum(s.quantity_sold for s in recent_sales)
            daily_demand = total_sold / 30.0

            forecasted_30d = max(math.ceil(daily_demand * 30), math.ceil(p.reorder_level * 1.2))
            lead_time_demand = math.ceil(daily_demand * lead_time_days)
            safety_stock = math.ceil(p.reorder_level * 0.5)

            target_stock = p.reorder_level * 2 + lead_time_demand + safety_stock
            recommended_qty = max(0, target_stock - current_stock)

            priority = "NORMAL"
            if current_stock == 0 or current_stock <= p.reorder_level * 0.5:
                priority = "CRITICAL"
            elif current_stock <= p.reorder_level:
                priority = "HIGH"
            elif current_stock <= p.reorder_level * 1.5 or current_stock < forecasted_30d:
                priority = "MEDIUM"

            status = "ORDERED" if p.product_id in ordered_products else "PENDING_REVIEW"

            if priority != "NORMAL" or recommended_qty > 0:
                results.append({
                    "product_id": p.product_id,
                    "product_name": p.product_name,
                    "category": p.category,
                    "current_stock": current_stock,
                    "reorder_level": p.reorder_level,
                    "forecasted_demand": forecasted_30d,
                    "recommended_quantity": recommended_qty if recommended_qty > 0 else p.reorder_level,
                    "supplier_id": p.supplier_id,
                    "supplier_name": supplier_name,
                    "priority": priority,
                    "status": status,
                    "lead_time_days": lead_time_days,
                })

    return sorted(results, key=lambda x: priority_order.get(x["priority"], 0), reverse=True)

import math
import uuid
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from sqlmodel import Session, select
from .models import Sale, Product, Inventory, Forecast
from .database import engine

def compute_forecast(
    product_id: str,
    period: str = "30_DAYS",
    lookback_days: int = 30,
    forecast_period: Optional[str] = None,
) -> Dict[str, Any]:
    """Generates transparent moving-average demand forecast using SQLite records."""
    if forecast_period is not None:
        period = forecast_period
    horizon_map = {
        "7_DAYS": 7,
        "30_DAYS": 30,
        "90_DAYS": 90,
        "6_MONTHS": 180,
    }
    horizon_days = horizon_map.get(period, 30)

    with Session(engine) as session:
        product = session.exec(select(Product).where(Product.product_id == product_id)).first()
        if not product:
            return {"success": False, "error": f"Product {product_id} not found."}

        inv = session.exec(select(Inventory).where(Inventory.product_id == product_id)).first()
        current_stock = inv.current_stock if inv else 0

        # Query sales within lookback period
        cutoff_date = (datetime.utcnow() - timedelta(days=lookback_days)).isoformat()
        sales_records = session.exec(
            select(Sale).where(Sale.product_id == product_id, Sale.sale_date >= cutoff_date)
        ).all()

        if not sales_records:
            return {
                "success": False,
                "error": f"Insufficient historical sales data for {product.product_name} within the last {lookback_days} days to generate an accurate forecast.",
            }

        total_sold = sum(s.quantity_sold for s in sales_records)
        daily_average = total_sold / lookback_days
        predicted_demand = max(1, math.ceil(daily_average * horizon_days))
        stock_shortage = max(0, predicted_demand - current_stock)

        # Statistical confidence based on frequency
        days_with_sales = len(set(s.sale_date[:10] for s in sales_records))
        frequency_ratio = min(1.0, days_with_sales / min(lookback_days, 14))
        confidence_score = round(80.0 + frequency_ratio * 18.0, 1)

        forecast_id = f"FC-{uuid.uuid4().hex[:8].upper()}"
        now_iso = datetime.utcnow().isoformat()

        forecast_row = Forecast(
            forecast_id=forecast_id,
            product_id=product_id,
            forecast_period=period,
            historical_period=f"Last {lookback_days} Days",
            predicted_demand=predicted_demand,
            daily_average=round(daily_average, 2),
            historical_sales_sum=total_sold,
            current_stock=current_stock,
            stock_shortage=stock_shortage,
            confidence_score=confidence_score,
            generated_at=now_iso,
        )
        session.add(forecast_row)
        session.commit()

        return {
            "success": True,
            "forecast_id": forecast_id,
            "product_id": product_id,
            "product_name": product.product_name,
            "forecast_period": period,
            "historical_period": f"Last {lookback_days} Days",
            "predicted_demand": predicted_demand,
            "daily_average": round(daily_average, 2),
            "historical_sales_sum": total_sold,
            "current_stock": current_stock,
            "stock_shortage": stock_shortage,
            "confidence_score": confidence_score,
            "generated_at": now_iso,
        }

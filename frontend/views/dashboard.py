from typing import Any
import reflex as rx
from frontend.state import AppState
from frontend.styles import (
    BG_CARD,
    BG_TABLE,
    BORDER,
    TEXT_PRIMARY,
    TEXT_MUTED,
    GREEN,
    RED,
    AMBER,
    BLUE,
    BTN_WHITE_STYLE,
    BTN_GREEN_STYLE,
    CARD_STYLE,
)


def kpi_card(title: str, value: Any, subtitle: str, icon_tag: str, icon_color: str, prefix: str = "", suffix: str = "") -> rx.Component:
    val_display = rx.hstack(
        rx.text(prefix, font_size="1.35rem", font_weight="700", color=TEXT_PRIMARY, font_family="monospace") if prefix else rx.fragment(),
        rx.text(value, font_size="1.35rem", font_weight="700", color=TEXT_PRIMARY, font_family="monospace"),
        rx.text(suffix, font_size="1.35rem", font_weight="700", color=TEXT_PRIMARY, font_family="monospace") if suffix else rx.fragment(),
        spacing="0",
        align="baseline",
    )
    return rx.box(
        rx.hstack(
            rx.vstack(
                rx.text(title, font_size="0.75rem", color=TEXT_MUTED),
                val_display,
                rx.text(subtitle, font_size="0.6875rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            rx.icon(tag=icon_tag, size=20, color=icon_color),
            justify="between",
            align="start",
            width="100%",
        ),
        style=CARD_STYLE,
        flex="1",
    )


def dashboard_view() -> rx.Component:
    return rx.vstack(
        # Top Banner
        rx.hstack(
            rx.vstack(
                rx.text("Enterprise Inventory & Demand Intelligence", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Real-time SQLite transaction telemetry, mathematical moving-average forecasting, and automated reorder alerts.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            rx.hstack(
                rx.button(
                    rx.hstack(rx.icon(tag="boxes", size=14), rx.text("Stock Operations")),
                    style=BTN_GREEN_STYLE,
                    on_click=lambda: AppState.set_view("inventory"),
                ),
                rx.button(
                    rx.hstack(rx.icon(tag="trending-up", size=14), rx.text("Record Sale")),
                    style=BTN_WHITE_STYLE,
                    on_click=lambda: AppState.set_view("sales"),
                ),
                spacing="2",
            ),
            style=CARD_STYLE,
            width="100%",
            align="center",
        ),

        # 8 KPI Cards (Grid)
        rx.grid(
            kpi_card("Total Catalog Products", AppState.total_products_count, "Across 6 active categories", "package", BLUE),
            kpi_card("Active Stock Units", AppState.total_stock_units, "Warehouse balance", "boxes", GREEN),
            kpi_card("Inventory Valuation", AppState.inventory_valuation, "Cost basis", "dollar-sign", GREEN, prefix="$"),
            kpi_card("Total Sales Revenue", AppState.total_sales_revenue, "Logged revenue", "trending-up", BLUE, prefix="$"),
            kpi_card("Low Stock Items", AppState.low_stock_count, "Approaching threshold", "triangle_alert", AMBER),
            kpi_card("Critical Deficits", AppState.critical_stock_count, "Below reorder level", "triangle_alert", RED),
            kpi_card("Pending POs", AppState.pending_pos_count, "Awaiting receipt", "shopping-bag", BLUE),
            kpi_card("Forecasted Demand", AppState.total_forecast_units, "30-day projection", "line-chart", GREEN, suffix=" units"),
            columns="4",
            spacing="3",
            width="100%",
        ),

        # Bottom Grid: Recent Activity Ledger & Restock Priority Alerts
        rx.grid(
            # Recent Transactions
            rx.box(
                rx.vstack(
                    rx.hstack(
                        rx.vstack(
                            rx.text("Recent Database Transactions", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                            rx.text("Live transactional audit log of inventory changes", font_size="0.6875rem", color=TEXT_MUTED),
                            spacing="0",
                            align="start",
                        ),
                        rx.spacer(),
                        rx.button("Full Ledger", variant="ghost", size="1", color=TEXT_MUTED, on_click=lambda: AppState.set_view("inventory")),
                        width="100%",
                        align="center",
                        padding_bottom="0.5rem",
                        border_bottom=f"1px solid {BORDER}",
                    ),
                    rx.table.root(
                        rx.table.header(
                            rx.table.row(
                                rx.table.column_header_cell("Txn ID"),
                                rx.table.column_header_cell("Product"),
                                rx.table.column_header_cell("Type"),
                                rx.table.column_header_cell("Units", justify="end"),
                                rx.table.column_header_cell("Timestamp"),
                            )
                        ),
                        rx.table.body(
                            rx.foreach(
                                AppState.recent_transactions,
                                lambda t: rx.table.row(
                                    rx.table.cell(rx.text(t["transaction_id"], font_family="monospace", font_weight="600", color=TEXT_PRIMARY, font_size="0.6875rem")),
                                    rx.table.cell(rx.text(t["product_name"], max_width="12rem", is_truncated=True, color=TEXT_PRIMARY, font_size="0.75rem")),
                                    rx.table.cell(
                                        rx.badge(
                                            t["transaction_type"],
                                            color_scheme=rx.cond(t["transaction_type"] == "STOCK_IN", "green", "red"),
                                            size="1",
                                        )
                                    ),
                                    rx.table.cell(
                                        rx.text(
                                            t["quantity"],
                                            font_family="monospace",
                                            font_weight="700",
                                            color=rx.cond(t["transaction_type"] == "STOCK_IN", GREEN, RED),
                                            font_size="0.75rem",
                                        ),
                                        justify="end",
                                    ),
                                    rx.table.cell(rx.text(t["transaction_date"], color=TEXT_MUTED, font_size="0.6875rem")),
                                ),
                            )
                        ),
                        width="100%",
                        size="1",
                    ),
                    spacing="3",
                    width="100%",
                ),
                style=CARD_STYLE,
                grid_column="span 3",
            ),

            # Low Stock Callout
            rx.box(
                rx.vstack(
                    rx.hstack(
                        rx.icon(tag="triangle_alert", size=16, color=RED),
                        rx.text("Critical Restock Alerts", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                        rx.spacer(),
                        rx.badge("Action Required", color_scheme="red", size="1"),
                        width="100%",
                        align="center",
                        padding_bottom="0.5rem",
                        border_bottom=f"1px solid {BORDER}",
                    ),
                    rx.text("Products breaching reorder thresholds requiring replenishment orders:", font_size="0.6875rem", color=TEXT_MUTED),
                    rx.vstack(
                        rx.foreach(
                            AppState.recent_recommendations,
                            lambda r: rx.hstack(
                                rx.vstack(
                                    rx.text(r["product_name"], font_size="0.75rem", font_weight="600", color=TEXT_PRIMARY, max_width="10rem", is_truncated=True),
                                    rx.text("Available: ", r["current_stock"], " / Reorder: ", r["reorder_level"], font_size="0.6875rem", color=TEXT_MUTED),
                                    spacing="0",
                                    align="start",
                                ),
                                rx.spacer(),
                                rx.badge("+", r["recommended_quantity"], " Units", color_scheme="green", size="1"),
                                width="100%",
                                padding="0.5rem",
                                background_color=BG_TABLE,
                                border=f"1px solid {BORDER}",
                                border_radius="0.375rem",
                                align="center",
                            ),
                        ),
                        width="100%",
                        spacing="2",
                    ),
                    rx.button(
                        "Review Reorder Guidance",
                        style=BTN_WHITE_STYLE,
                        width="100%",
                        on_click=lambda: AppState.set_view("reorder"),
                    ),
                    spacing="3",
                    width="100%",
                ),
                style=CARD_STYLE,
                grid_column="span 1",
            ),
            columns="4",
            spacing="4",
            width="100%",
        ),
        spacing="5",
        width="100%",
    )

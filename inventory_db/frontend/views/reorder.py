import reflex as rx
from inventory_db.state.state import AppState
from ..styles import (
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
    CARD_STYLE,
)


def reorder_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.box(
            rx.vstack(
                rx.text("Low Stock Alerts & Reorder Guidance", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Automated stock replenishment algorithm: Target = (2 × Reorder Level) + (Daily Demand × Lead Time) - Current Stock", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Reorder Recommendations Table
        rx.box(
            rx.table.root(
                rx.table.header(
                    rx.table.row(
                        rx.table.column_header_cell("Priority"),
                        rx.table.column_header_cell("Product Name"),
                        rx.table.column_header_cell("SKU"),
                        rx.table.column_header_cell("Current Stock", justify="end"),
                        rx.table.column_header_cell("Reorder Level", justify="end"),
                        rx.table.column_header_cell("30D Forecast", justify="end"),
                        rx.table.column_header_cell("Suggested Order", justify="end"),
                        rx.table.column_header_cell("Supplier"),
                        rx.table.column_header_cell("Action", justify="center"),
                    )
                ),
                rx.table.body(
                    rx.foreach(
                        AppState.recommendations,
                        lambda r: rx.table.row(
                            rx.table.cell(
                                rx.badge(
                                    r["priority"],
                                    color_scheme=rx.cond(
                                        r["priority"] == "CRITICAL",
                                        "red",
                                        rx.cond(r["priority"] == "HIGH", "amber", "blue"),
                                    ),
                                    size="1",
                                )
                            ),
                            rx.table.cell(rx.text(r["product_name"], font_weight="600", color=TEXT_PRIMARY, font_size="0.75rem")),
                            rx.table.cell(rx.text(r["product_id"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem")),
                            rx.table.cell(rx.text(r["current_stock"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.8125rem"), justify="end"),
                            rx.table.cell(rx.text(r["reorder_level"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem"), justify="end"),
                            rx.table.cell(rx.text(r["forecasted_demand"], font_family="monospace", color=BLUE, font_size="0.75rem"), justify="end"),
                            rx.table.cell(rx.text("+", r["recommended_quantity"], font_family="monospace", font_weight="700", color=GREEN, font_size="0.875rem"), justify="end"),
                            rx.table.cell(rx.text(r["supplier_name"], color=TEXT_MUTED, font_size="0.75rem")),
                            rx.table.cell(
                                rx.button(
                                    "Create PO",
                                    style=BTN_WHITE_STYLE,
                                    size="1",
                                    on_click=lambda: AppState.set_view("purchase_orders"),
                                ),
                                justify="center",
                            ),
                        ),
                    )
                ),
                width="100%",
                size="2",
            ),
            style=CARD_STYLE,
            width="100%",
        ),
        spacing="4",
        width="100%",
    )

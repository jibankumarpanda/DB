import reflex as rx
from frontend.state import AppState
from frontend.styles import (
    BG_CARD,
    BG_TABLE,
    BORDER,
    TEXT_PRIMARY,
    TEXT_MUTED,
    GREEN,
    BLUE,
    RED,
    BTN_WHITE_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def reports_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.box(
            rx.vstack(
                rx.text("Reports & Analytics Engine", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Generate structured inventory movement, sales performance, and demand audit reports.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Report Selector Bar
        rx.hstack(
            rx.text("Report Type:", font_size="0.75rem", color=TEXT_MUTED, font_weight="600"),
            rx.select(
                ["INVENTORY", "SALES", "DEMAND", "PURCHASE"],
                value=AppState.report_type,
                on_change=AppState.set_report_type,
                style=INPUT_STYLE,
            ),
            rx.spacer(),
            rx.button(
                rx.hstack(rx.icon(tag="printer", size=14), rx.text("Print View")),
                style=BTN_WHITE_STYLE,
                size="1",
                on_click=rx.call_script("window.print()"),
            ),
            style=CARD_STYLE,
            width="100%",
            align="center",
            padding="0.75rem 1.25rem",
        ),

        # Active Report Table
        rx.box(
            rx.cond(
                AppState.report_type == "INVENTORY",
                rx.table.root(
                    rx.table.header(
                        rx.table.row(
                            rx.table.column_header_cell("Product Name"),
                            rx.table.column_header_cell("SKU"),
                            rx.table.column_header_cell("Category"),
                            rx.table.column_header_cell("Current Stock", justify="end"),
                            rx.table.column_header_cell("Reorder Level", justify="end"),
                            rx.table.column_header_cell("Status"),
                        )
                    ),
                    rx.table.body(
                        rx.foreach(
                            AppState.products,
                            lambda p: rx.table.row(
                                rx.table.cell(rx.text(p["product_name"], font_weight="600", color=TEXT_PRIMARY, font_size="0.75rem")),
                                rx.table.cell(rx.text(p["product_id"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.text(p["category"], color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.text(p["current_stock"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.8125rem"), justify="end"),
                                rx.table.cell(rx.text(p["reorder_level"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem"), justify="end"),
                                rx.table.cell(rx.badge(p["status"], size="1")),
                            ),
                        )
                    ),
                    width="100%",
                    size="2",
                ),
                rx.cond(
                    AppState.report_type == "SALES",
                    rx.table.root(
                        rx.table.header(
                            rx.table.row(
                                rx.table.column_header_cell("Sale ID"),
                                rx.table.column_header_cell("Product Name"),
                                rx.table.column_header_cell("Units Sold", justify="end"),
                                rx.table.column_header_cell("Unit Price", justify="end"),
                                rx.table.column_header_cell("Total Revenue", justify="end"),
                                rx.table.column_header_cell("Date"),
                            )
                        ),
                        rx.table.body(
                            rx.foreach(
                                AppState.sales,
                                lambda s: rx.table.row(
                                    rx.table.cell(rx.text(s["sale_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                                    rx.table.cell(rx.text(s["product_name"], font_weight="500", color=TEXT_PRIMARY, font_size="0.75rem")),
                                    rx.table.cell(rx.text(s["quantity_sold"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.8125rem"), justify="end"),
                                    rx.table.cell(rx.text("$", s["unit_price"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem"), justify="end"),
                                    rx.table.cell(rx.text("$", s["total_amount"], font_family="monospace", font_weight="700", color=GREEN, font_size="0.8125rem"), justify="end"),
                                    rx.table.cell(rx.text(s["sale_date"], color=TEXT_MUTED, font_size="0.6875rem")),
                                ),
                            )
                        ),
                        width="100%",
                        size="2",
                    ),
                    rx.cond(
                        AppState.report_type == "DEMAND",
                        rx.table.root(
                            rx.table.header(
                                rx.table.row(
                                    rx.table.column_header_cell("Forecast ID"),
                                    rx.table.column_header_cell("Product Name"),
                                    rx.table.column_header_cell("Horizon"),
                                    rx.table.column_header_cell("Predicted Demand", justify="end"),
                                    rx.table.column_header_cell("Confidence", justify="end"),
                                    rx.table.column_header_cell("Generated Date"),
                                )
                            ),
                            rx.table.body(
                                rx.foreach(
                                    AppState.forecasts,
                                    lambda f: rx.table.row(
                                        rx.table.cell(rx.text(f["forecast_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                                        rx.table.cell(rx.text(f["product_name"], font_weight="500", color=TEXT_PRIMARY, font_size="0.75rem")),
                                        rx.table.cell(rx.badge(f["forecast_period"], variant="outline", size="1")),
                                        rx.table.cell(rx.text(f["predicted_demand"], " units", font_family="monospace", font_weight="700", color=GREEN, font_size="0.8125rem"), justify="end"),
                                        rx.table.cell(rx.text(f["confidence_score"], "%", font_family="monospace", color=BLUE, font_size="0.75rem"), justify="end"),
                                        rx.table.cell(rx.text(f["generated_at"], color=TEXT_MUTED, font_size="0.6875rem")),
                                    ),
                                )
                            ),
                            width="100%",
                            size="2",
                        ),
                        rx.table.root(
                            rx.table.header(
                                rx.table.row(
                                    rx.table.column_header_cell("PO Number"),
                                    rx.table.column_header_cell("Supplier"),
                                    rx.table.column_header_cell("Order Date"),
                                    rx.table.column_header_cell("Expected Delivery"),
                                    rx.table.column_header_cell("Total Amount", justify="end"),
                                    rx.table.column_header_cell("Status"),
                                )
                            ),
                            rx.table.body(
                                rx.foreach(
                                    AppState.purchase_orders,
                                    lambda po: rx.table.row(
                                        rx.table.cell(rx.text(po["po_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                                        rx.table.cell(rx.text(po["supplier_name"], font_weight="500", color=TEXT_PRIMARY, font_size="0.75rem")),
                                        rx.table.cell(rx.text(po["order_date"], color=TEXT_MUTED, font_size="0.75rem")),
                                        rx.table.cell(rx.text(po["expected_delivery"], color=TEXT_MUTED, font_size="0.75rem")),
                                        rx.table.cell(rx.text("$", po["total_amount"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.8125rem"), justify="end"),
                                        rx.table.cell(rx.badge(po["status"], size="1")),
                                    ),
                                )
                            ),
                            width="100%",
                            size="2",
                        ),
                    ),
                ),
            ),
            style=CARD_STYLE,
            width="100%",
        ),
        spacing="4",
        width="100%",
    )

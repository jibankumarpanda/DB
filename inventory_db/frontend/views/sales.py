import reflex as rx
from inventory_db.state.state import AppState
from ..styles import (
    BG_CARD,
    BG_TABLE,
    BORDER,
    TEXT_PRIMARY,
    TEXT_MUTED,
    GREEN,
    BLUE,
    BTN_WHITE_STYLE,
    BTN_SECONDARY_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def record_sale_modal() -> rx.Component:
    return rx.dialog.root(
        rx.dialog.trigger(
            rx.button(
                rx.hstack(rx.icon(tag="plus", size=14), rx.text("Record New Sale")),
                style=BTN_WHITE_STYLE,
            )
        ),
        rx.dialog.content(
            rx.vstack(
                rx.dialog.title("Record Customer Sale", color=TEXT_PRIMARY),
                rx.dialog.description("Verifies stock availability, decrements inventory atomically, and issues a sales invoice.", color=TEXT_MUTED, font_size="0.75rem"),

                rx.vstack(
                    rx.text("Product Sold *", font_size="0.75rem", color=TEXT_MUTED),
                    rx.select(
                        ["PRD-EL-01", "PRD-EL-02", "PRD-EL-03", "PRD-EL-04", "PRD-HC-01", "PRD-HC-02", "PRD-HC-03", "PRD-HC-04", "PRD-GR-01", "PRD-GR-02", "PRD-GR-03", "PRD-CL-01", "PRD-CL-02", "PRD-HK-01", "PRD-HK-02", "PRD-OF-01", "PRD-OF-02", "PRD-PC-01"],
                        value=AppState.sale_form_product_id,
                        on_change=AppState.set_sale_form_product_id,
                        style=INPUT_STYLE,
                        width="100%",
                    ),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.vstack(
                    rx.text("Quantity Sold *", font_size="0.75rem", color=TEXT_MUTED),
                    rx.input(type="number", value=AppState.sale_form_quantity, on_change=AppState.set_sale_form_quantity, style=INPUT_STYLE, width="100%"),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.hstack(
                    rx.dialog.close(rx.button("Cancel", style=BTN_SECONDARY_STYLE)),
                    rx.button("Confirm & Invoice", style=BTN_WHITE_STYLE, on_click=AppState.commit_sale),
                    justify="end",
                    width="100%",
                    spacing="2",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            max_width="26rem",
        ),
    )


def sales_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.hstack(
            rx.vstack(
                rx.text("Sales Invoicing & Revenue Ledger", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Atomic sales pipeline: recording sales verifies stock, creates invoice records, and updates demand history.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            record_sale_modal(),
            style=CARD_STYLE,
            width="100%",
            align="center",
        ),

        # Sales Table
        rx.box(
            rx.table.root(
                rx.table.header(
                    rx.table.row(
                        rx.table.column_header_cell("Sale ID"),
                        rx.table.column_header_cell("Product Name"),
                        rx.table.column_header_cell("SKU"),
                        rx.table.column_header_cell("Quantity", justify="end"),
                        rx.table.column_header_cell("Unit Price", justify="end"),
                        rx.table.column_header_cell("Total Amount", justify="end"),
                        rx.table.column_header_cell("Sale Timestamp"),
                    )
                ),
                rx.table.body(
                    rx.foreach(
                        AppState.sales,
                        lambda s: rx.table.row(
                            rx.table.cell(rx.text(s["sale_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["product_name"], font_weight="500", color=TEXT_PRIMARY, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["product_id"], font_family="monospace", color=TEXT_MUTED, font_size="0.6875rem")),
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
            style=CARD_STYLE,
            width="100%",
        ),
        spacing="4",
        width="100%",
    )

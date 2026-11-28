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
    BTN_GREEN_STYLE,
    BTN_RED_STYLE,
    BTN_SECONDARY_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def stock_op_modal() -> rx.Component:
    return rx.dialog.root(
        rx.dialog.trigger(
            rx.button(
                rx.hstack(rx.icon(tag="boxes", size=14), rx.text("Perform Stock Operation")),
                style=BTN_GREEN_STYLE,
            )
        ),
        rx.dialog.content(
            rx.vstack(
                rx.dialog.title("Execute Stock Operation", color=TEXT_PRIMARY),
                rx.dialog.description("Audited inventory modification enforcing non-negative stock invariants.", color=TEXT_MUTED, font_size="0.75rem"),
                
                rx.vstack(
                    rx.text("Transaction Type *", font_size="0.75rem", color=TEXT_MUTED),
                    rx.select(
                        ["STOCK_IN", "STOCK_OUT", "RETURN", "MANUAL_ADJUSTMENT"],
                        value=AppState.stock_op_type,
                        on_change=AppState.set_stock_op_type,
                        style=INPUT_STYLE,
                        width="100%",
                    ),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.vstack(
                    rx.text("Product *", font_size="0.75rem", color=TEXT_MUTED),
                    rx.select(
                        ["PRD-EL-01", "PRD-EL-02", "PRD-EL-03", "PRD-EL-04", "PRD-HC-01", "PRD-HC-02", "PRD-HC-03", "PRD-HC-04", "PRD-GR-01", "PRD-GR-02", "PRD-GR-03", "PRD-CL-01", "PRD-CL-02", "PRD-HK-01", "PRD-HK-02", "PRD-OF-01", "PRD-OF-02", "PRD-PC-01"],
                        value=AppState.stock_op_product_id,
                        on_change=AppState.set_stock_op_product_id,
                        style=INPUT_STYLE,
                        width="100%",
                    ),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.vstack(
                    rx.text("Quantity (Signed delta for manual adjustment) *", font_size="0.75rem", color=TEXT_MUTED),
                    rx.input(type="number", value=AppState.stock_op_quantity, on_change=AppState.set_stock_op_quantity, style=INPUT_STYLE, width="100%"),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.vstack(
                    rx.text("Reason *", font_size="0.75rem", color=TEXT_MUTED),
                    rx.input(placeholder="e.g. Restocking, damaged box, audit reconciliation", value=AppState.stock_op_reason, on_change=AppState.set_stock_op_reason, style=INPUT_STYLE, width="100%"),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.hstack(
                    rx.dialog.close(rx.button("Cancel", style=BTN_SECONDARY_STYLE)),
                    rx.button("Commit Operation", style=BTN_GREEN_STYLE, on_click=AppState.execute_stock_operation),
                    justify="end",
                    width="100%",
                    spacing="2",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            max_width="28rem",
        ),
    )


def inventory_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.hstack(
            rx.vstack(
                rx.text("Inventory Balances & Audited Stock Ledger", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Inspect real-time stock balances, execute audited stock-ins/outs, and view full transaction histories.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            stock_op_modal(),
            style=CARD_STYLE,
            width="100%",
            align="center",
        ),

        # Balances Table
        rx.box(
            rx.vstack(
                rx.text("Active Warehouse Balances", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.table.root(
                    rx.table.header(
                        rx.table.row(
                            rx.table.column_header_cell("Product Name"),
                            rx.table.column_header_cell("SKU / Product ID"),
                            rx.table.column_header_cell("Available Stock", justify="end"),
                            rx.table.column_header_cell("Reorder Level", justify="end"),
                            rx.table.column_header_cell("Last Updated"),
                        )
                    ),
                    rx.table.body(
                        rx.foreach(
                            AppState.inventory,
                            lambda inv: rx.table.row(
                                rx.table.cell(rx.text(inv["product_name"], font_weight="600", color=TEXT_PRIMARY, font_size="0.75rem")),
                                rx.table.cell(rx.text(inv["product_id"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.text(inv["current_stock"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.875rem"), justify="end"),
                                rx.table.cell(rx.text(inv["reorder_level"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem"), justify="end"),
                                rx.table.cell(rx.text(inv["last_updated"], color=TEXT_MUTED, font_size="0.6875rem")),
                            ),
                        )
                    ),
                    width="100%",
                    size="2",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Movement History Ledger
        rx.box(
            rx.vstack(
                rx.text("Stock Movement Audit Ledger", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.table.root(
                    rx.table.header(
                        rx.table.row(
                            rx.table.column_header_cell("Txn ID"),
                            rx.table.column_header_cell("Product"),
                            rx.table.column_header_cell("Operation"),
                            rx.table.column_header_cell("Units", justify="end"),
                            rx.table.column_header_cell("Reason"),
                            rx.table.column_header_cell("User"),
                            rx.table.column_header_cell("Timestamp"),
                        )
                    ),
                    rx.table.body(
                        rx.foreach(
                            AppState.transactions,
                            lambda t: rx.table.row(
                                rx.table.cell(rx.text(t["transaction_id"], font_family="monospace", font_weight="600", color=TEXT_PRIMARY, font_size="0.6875rem")),
                                rx.table.cell(rx.text(t["product_name"], color=TEXT_PRIMARY, font_size="0.75rem")),
                                rx.table.cell(rx.badge(t["transaction_type"], color_scheme=rx.cond(t["transaction_type"] == "STOCK_IN", "green", "red"), size="1")),
                                rx.table.cell(rx.text(t["quantity"], font_family="monospace", font_weight="700", color=rx.cond(t["transaction_type"] == "STOCK_IN", GREEN, RED), font_size="0.75rem"), justify="end"),
                                rx.table.cell(rx.text(t["reason"], color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.text(t["user"], color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.text(t["transaction_date"], color=TEXT_MUTED, font_size="0.6875rem")),
                            ),
                        )
                    ),
                    width="100%",
                    size="1",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            width="100%",
        ),
        spacing="4",
        width="100%",
    )

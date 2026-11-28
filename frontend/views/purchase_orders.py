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
    AMBER,
    BTN_WHITE_STYLE,
    BTN_GREEN_STYLE,
    BTN_SECONDARY_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def create_po_modal() -> rx.Component:
    return rx.dialog.root(
        rx.dialog.trigger(
            rx.button(
                rx.hstack(rx.icon(tag="plus", size=14), rx.text("Create Purchase Order")),
                style=BTN_WHITE_STYLE,
            )
        ),
        rx.dialog.content(
            rx.vstack(
                rx.dialog.title("Requisition Purchase Order", color=TEXT_PRIMARY),
                rx.dialog.description("Draft procurement order and commit to supplier schedule.", color=TEXT_MUTED, font_size="0.75rem"),

                rx.grid(
                    rx.vstack(
                        rx.text("Supplier (Vendor) *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(
                            ["SUP-101", "SUP-102", "SUP-103", "SUP-104", "SUP-105", "SUP-106", "SUP-107", "SUP-108"],
                            value=AppState.po_supplier_id,
                            on_change=AppState.set_po_supplier_id,
                            style=INPUT_STYLE,
                            width="100%",
                        ),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Expected Delivery Date *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(type="date", value=AppState.po_delivery_date, on_change=AppState.set_po_delivery_date, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.grid(
                    rx.vstack(
                        rx.text("Product Item *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(
                            ["PRD-EL-01", "PRD-EL-02", "PRD-EL-03", "PRD-EL-04", "PRD-HC-01", "PRD-HC-02", "PRD-HC-03", "PRD-HC-04", "PRD-GR-01", "PRD-GR-02", "PRD-GR-03", "PRD-CL-01", "PRD-CL-02", "PRD-HK-01", "PRD-HK-02", "PRD-OF-01", "PRD-OF-02", "PRD-PC-01"],
                            value=AppState.po_item_product_id,
                            on_change=AppState.set_po_item_product_id,
                            style=INPUT_STYLE,
                            width="100%",
                        ),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Order Quantity *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(type="number", value=AppState.po_item_quantity, on_change=AppState.set_po_item_quantity, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.vstack(
                    rx.text("Requisition Notes", font_size="0.75rem", color=TEXT_MUTED),
                    rx.input(placeholder="Contract reference, delivery dock...", value=AppState.po_notes, on_change=AppState.set_po_notes, style=INPUT_STYLE, width="100%"),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.hstack(
                    rx.dialog.close(rx.button("Cancel", style=BTN_SECONDARY_STYLE)),
                    rx.button("Transmit Purchase Order", style=BTN_WHITE_STYLE, on_click=AppState.submit_po),
                    justify="end",
                    width="100%",
                    spacing="2",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            max_width="30rem",
        ),
    )


def purchase_orders_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.hstack(
            rx.vstack(
                rx.text("Purchase Order Lifecycle & Procurement", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Manage procurement workflows: Pending → Approved → Ordered → Received (with automatic stock intake).", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            create_po_modal(),
            style=CARD_STYLE,
            width="100%",
            align="center",
        ),

        # PO Table
        rx.box(
            rx.table.root(
                rx.table.header(
                    rx.table.row(
                        rx.table.column_header_cell("PO Number"),
                        rx.table.column_header_cell("Supplier"),
                        rx.table.column_header_cell("Order Date"),
                        rx.table.column_header_cell("Expected Delivery"),
                        rx.table.column_header_cell("Total Amount", justify="end"),
                        rx.table.column_header_cell("Status"),
                        rx.table.column_header_cell("Lifecycle Actions", justify="center"),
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
                            rx.table.cell(
                                rx.badge(
                                    po["status"],
                                    color_scheme=rx.cond(
                                        po["status"] == "Received",
                                        "green",
                                        rx.cond(
                                            po["status"] == "Approved",
                                            "blue",
                                            rx.cond(po["status"] == "Ordered", "purple", "amber"),
                                        ),
                                    ),
                                    size="1",
                                )
                            ),
                            rx.table.cell(
                                rx.hstack(
                                    rx.cond(
                                        po["status"] == "Pending",
                                        rx.button("Approve", size="1", style=BTN_GREEN_STYLE, on_click=lambda: AppState.update_po_status(po["po_id"], "Approved")),
                                        rx.fragment(),
                                    ),
                                    rx.cond(
                                        po["status"] == "Approved",
                                        rx.button("Dispatch", size="1", style=BTN_WHITE_STYLE, on_click=lambda: AppState.update_po_status(po["po_id"], "Ordered")),
                                        rx.fragment(),
                                    ),
                                    rx.cond(
                                        po["status"] == "Ordered",
                                        rx.button("Receive Goods", size="1", style=BTN_GREEN_STYLE, on_click=lambda: AppState.update_po_status(po["po_id"], "Received")),
                                        rx.fragment(),
                                    ),
                                    rx.cond(
                                        (po["status"] != "Received") & (po["status"] != "Cancelled"),
                                        rx.button("Cancel", size="1", variant="ghost", color=RED, on_click=lambda: AppState.update_po_status(po["po_id"], "Cancelled")),
                                        rx.fragment(),
                                    ),
                                    spacing="1",
                                    justify="center",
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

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
    BTN_WHITE_STYLE,
    BTN_SECONDARY_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def add_product_modal() -> rx.Component:
    return rx.dialog.root(
        rx.dialog.trigger(
            rx.button(
                rx.hstack(rx.icon(tag="plus", size=14), rx.text("Add Product")),
                style=BTN_WHITE_STYLE,
            )
        ),
        rx.dialog.content(
            rx.vstack(
                rx.dialog.title("Register New Product", color=TEXT_PRIMARY),
                rx.dialog.description("Add catalog product and set initial inventory balance in SQLite.", color=TEXT_MUTED, font_size="0.75rem"),
                
                rx.grid(
                    rx.vstack(
                        rx.text("Product ID (Unique PK) *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="PRD-XX-01", value=AppState.form_product_id, on_change=AppState.set_form_product_id, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Product Name *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="e.g. 4K Monitor", value=AppState.form_product_name, on_change=AppState.set_form_product_name, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.grid(
                    rx.vstack(
                        rx.text("Category", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(["Electronics", "Healthcare", "Grocery", "Clothing", "Home & Kitchen", "Office Supplies"], value=AppState.form_category, on_change=AppState.set_form_category, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Supplier (FK)", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(["SUP-101", "SUP-102", "SUP-103", "SUP-104", "SUP-105", "SUP-106", "SUP-107", "SUP-108"], value=AppState.form_supplier_id, on_change=AppState.set_form_supplier_id, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.grid(
                    rx.vstack(
                        rx.text("Unit Price ($)", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(type="number", value=AppState.form_unit_price, on_change=AppState.set_form_unit_price, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Initial Stock", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(type="number", value=AppState.form_initial_stock, on_change=AppState.set_form_initial_stock, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Reorder Level", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(type="number", value=AppState.form_reorder_level, on_change=AppState.set_form_reorder_level, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="3",
                    spacing="3",
                    width="100%",
                ),

                rx.vstack(
                    rx.text("Description", font_size="0.75rem", color=TEXT_MUTED),
                    rx.text_area(placeholder="Product specifications...", value=AppState.form_description, on_change=AppState.set_form_description, style=INPUT_STYLE, width="100%"),
                    spacing="1",
                    align="start",
                    width="100%",
                ),

                rx.hstack(
                    rx.dialog.close(rx.button("Cancel", style=BTN_SECONDARY_STYLE)),
                    rx.button("Save Product", style=BTN_WHITE_STYLE, on_click=AppState.add_product),
                    justify="end",
                    width="100%",
                    spacing="2",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            max_width="32rem",
        ),
    )


def products_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.hstack(
            rx.vstack(
                rx.text("Product Catalog & Master Records", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Manage product specifications, supplier associations, unit prices, and replenishment thresholds.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            add_product_modal(),
            style=CARD_STYLE,
            width="100%",
            align="center",
        ),

        # Filter and Search
        rx.hstack(
            rx.text(f"Showing {AppState.total_products_count} catalog items", font_size="0.75rem", color=TEXT_MUTED, font_family="monospace"),
            rx.spacer(),
            rx.select(
                ["ALL", "Electronics", "Healthcare", "Grocery", "Clothing", "Home & Kitchen", "Office Supplies"],
                value=AppState.product_category_filter,
                on_change=AppState.set_product_category_filter,
                style=INPUT_STYLE,
            ),
            style=CARD_STYLE,
            width="100%",
            align="center",
            padding="0.75rem 1.25rem",
        ),

        # Products Table
        rx.box(
            rx.table.root(
                rx.table.header(
                    rx.table.row(
                        rx.table.column_header_cell("Product ID"),
                        rx.table.column_header_cell("Product Name"),
                        rx.table.column_header_cell("Category"),
                        rx.table.column_header_cell("Unit Price", justify="end"),
                        rx.table.column_header_cell("Current Stock", justify="end"),
                        rx.table.column_header_cell("Reorder Level", justify="end"),
                        rx.table.column_header_cell("Supplier"),
                        rx.table.column_header_cell("Status"),
                        rx.table.column_header_cell("Actions", justify="center"),
                    )
                ),
                rx.table.body(
                    rx.foreach(
                        AppState.products,
                        lambda p: rx.table.row(
                            rx.table.cell(rx.text(p["product_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                            rx.table.cell(rx.text(p["product_name"], font_weight="500", color=TEXT_PRIMARY, font_size="0.75rem", max_width="16rem", is_truncated=True)),
                            rx.table.cell(rx.badge(p["category"], variant="outline", size="1")),
                            rx.table.cell(rx.text("$", p["unit_price"], font_family="monospace", color=TEXT_PRIMARY, font_size="0.75rem"), justify="end"),
                            rx.table.cell(rx.text(p["current_stock"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.8125rem"), justify="end"),
                            rx.table.cell(rx.text(p["reorder_level"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem"), justify="end"),
                            rx.table.cell(rx.text(p["supplier_name"], color=TEXT_MUTED, font_size="0.75rem", max_width="10rem", is_truncated=True)),
                            rx.table.cell(
                                rx.badge(
                                    p["status"],
                                    color_scheme=rx.cond(
                                        p["status"] == "HEALTHY",
                                        "green",
                                        rx.cond(p["status"] == "LOW", "amber", "red"),
                                    ),
                                    size="1",
                                )
                            ),
                            rx.table.cell(
                                rx.button(
                                    rx.icon(tag="trash-2", size=12, color=RED),
                                    variant="ghost",
                                    size="1",
                                    on_click=lambda: AppState.delete_product(p["product_id"]),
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
            overflow_x="auto",
        ),
        spacing="4",
        width="100%",
    )

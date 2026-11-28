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
    AMBER,
    RED,
    CARD_STYLE,
    INPUT_STYLE,
)


def erd_table_box(title: str, pk_name: str, fields: list[str], border_color: str) -> rx.Component:
    return rx.box(
        rx.vstack(
            rx.hstack(
                rx.text(title, font_weight="700", font_size="0.75rem", color=border_color, font_family="monospace"),
                rx.spacer(),
                rx.badge("PK: " + pk_name, size="1", variant="outline"),
                width="100%",
                padding_bottom="0.4rem",
                border_bottom=f"1px solid {BORDER}",
                align="center",
            ),
            rx.vstack(
                *[rx.text(f, font_size="0.6875rem", color=TEXT_MUTED, font_family="monospace") for f in fields],
                spacing="1",
                align="start",
            ),
            spacing="2",
            width="100%",
        ),
        background_color=BG_TABLE,
        border=f"2px solid {border_color}80",
        border_radius="0.5rem",
        padding="0.75rem",
    )


def database_explorer_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.box(
            rx.vstack(
                rx.text("Relational Database Explorer & ERD Visualizer", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("DBMS Academic Verification: Entity-Relationship Diagram (ERD), table schema introspection, and SQLite metadata.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Database Engine Statistics
        rx.grid(
            rx.box(rx.text("Relational Tables", font_size="0.6875rem", color=TEXT_MUTED), rx.text(AppState.db_stats["total_tables"], font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY, font_family="monospace"), style=CARD_STYLE),
            rx.box(rx.text("Total SQLite Tuples", font_size="0.6875rem", color=TEXT_MUTED), rx.text(AppState.db_stats["total_records"], font_size="1.25rem", font_weight="700", color=GREEN, font_family="monospace"), style=CARD_STYLE),
            rx.box(rx.text("Catalog Products", font_size="0.6875rem", color=TEXT_MUTED), rx.text(AppState.db_stats["total_products"], font_size="1.25rem", font_weight="700", color=BLUE, font_family="monospace"), style=CARD_STYLE),
            rx.box(rx.text("Transactions Logged", font_size="0.6875rem", color=TEXT_MUTED), rx.text(AppState.db_stats["total_transactions"], font_size="1.25rem", font_weight="700", color=AMBER, font_family="monospace"), style=CARD_STYLE),
            columns="4",
            spacing="3",
            width="100%",
        ),

        # Visual ERD Entity-Relationship Diagram
        rx.box(
            rx.vstack(
                rx.text("Entity-Relationship Diagram (ERD) - 8 Normalized Tables (3NF)", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.grid(
                    erd_table_box("suppliers", "supplier_id", ["supplier_id (PK)", "supplier_name", "contact_person", "email", "phone", "address"], BLUE),
                    erd_table_box("products", "product_id", ["product_id (PK)", "product_name", "category", "unit_price", "reorder_level", "supplier_id (FK)"], GREEN),
                    erd_table_box("inventory", "inventory_id", ["inventory_id (PK)", "product_id (FK, UK)", "current_stock", "last_updated"], AMBER),
                    erd_table_box("sales", "sale_id", ["sale_id (PK)", "product_id (FK)", "quantity_sold", "unit_price", "total_amount", "sale_date"], RED),
                    erd_table_box("inventory_transactions", "transaction_id", ["transaction_id (PK)", "product_id (FK)", "transaction_type", "quantity", "reason"], BLUE),
                    erd_table_box("forecasts", "forecast_id", ["forecast_id (PK)", "product_id (FK)", "forecast_period", "predicted_demand", "confidence_score"], GREEN),
                    erd_table_box("purchase_orders", "po_id", ["po_id (PK)", "supplier_id (FK)", "order_date", "expected_delivery", "status", "total_amount"], AMBER),
                    erd_table_box("purchase_order_items", "item_id", ["item_id (PK)", "po_id (FK)", "product_id (FK)", "quantity", "unit_price", "subtotal"], RED),
                    columns="4",
                    spacing="3",
                    width="100%",
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Table Schema Inspector
        rx.box(
            rx.vstack(
                rx.text("Table Schema Inspector (SQLite Data Dictionary)", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.table.root(
                    rx.table.header(
                        rx.table.row(
                            rx.table.column_header_cell("Table Name"),
                            rx.table.column_header_cell("Description"),
                            rx.table.column_header_cell("Columns Count"),
                        )
                    ),
                    rx.table.body(
                        rx.foreach(
                            AppState.table_schemas,
                            lambda t: rx.table.row(
                                rx.table.cell(rx.text(t["tableName"], font_family="monospace", font_weight="700", color=GREEN, font_size="0.75rem")),
                                rx.table.cell(rx.text(t["description"], color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.badge(t["column_count"], " columns", variant="outline", size="1")),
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
        spacing="4",
        width="100%",
    )

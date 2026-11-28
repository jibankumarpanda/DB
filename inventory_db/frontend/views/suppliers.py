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
    RED,
    BTN_WHITE_STYLE,
    BTN_SECONDARY_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def add_supplier_modal() -> rx.Component:
    return rx.dialog.root(
        rx.dialog.trigger(
            rx.button(
                rx.hstack(rx.icon(tag="plus", size=14), rx.text("Add Supplier")),
                style=BTN_WHITE_STYLE,
            )
        ),
        rx.dialog.content(
            rx.vstack(
                rx.dialog.title("Enroll New Supplier", color=TEXT_PRIMARY),
                rx.dialog.description("Register vendor entity, contact channel, and physical address.", color=TEXT_MUTED, font_size="0.75rem"),

                rx.grid(
                    rx.vstack(
                        rx.text("Supplier ID (PK) *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="SUP-109", value=AppState.sup_id, on_change=AppState.set_sup_id, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Company Name *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="Apex Logistics Ltd.", value=AppState.sup_name, on_change=AppState.set_sup_name, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.grid(
                    rx.vstack(
                        rx.text("Contact Person", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="Jane Doe", value=AppState.sup_contact, on_change=AppState.set_sup_contact, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Email *", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(type="email", placeholder="orders@vendor.com", value=AppState.sup_email, on_change=AppState.set_sup_email, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.grid(
                    rx.vstack(
                        rx.text("Phone", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="+1 (555) 000-0000", value=AppState.sup_phone, on_change=AppState.set_sup_phone, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Address", font_size="0.75rem", color=TEXT_MUTED),
                        rx.input(placeholder="City, State, Zip", value=AppState.sup_address, on_change=AppState.set_sup_address, style=INPUT_STYLE, width="100%"),
                        spacing="1",
                        align="start",
                    ),
                    columns="2",
                    spacing="3",
                    width="100%",
                ),

                rx.hstack(
                    rx.dialog.close(rx.button("Cancel", style=BTN_SECONDARY_STYLE)),
                    rx.button("Save Supplier", style=BTN_WHITE_STYLE, on_click=AppState.add_supplier),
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


def suppliers_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.hstack(
            rx.vstack(
                rx.text("Supplier Directory & Vendor Relations", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Maintain authorized vendor accounts, contact channels, and view supplied catalog product counts.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            rx.spacer(),
            add_supplier_modal(),
            style=CARD_STYLE,
            width="100%",
            align="center",
        ),

        # Suppliers Table
        rx.box(
            rx.table.root(
                rx.table.header(
                    rx.table.row(
                        rx.table.column_header_cell("Supplier ID"),
                        rx.table.column_header_cell("Company Name"),
                        rx.table.column_header_cell("Contact Person"),
                        rx.table.column_header_cell("Email"),
                        rx.table.column_header_cell("Phone"),
                        rx.table.column_header_cell("Address"),
                        rx.table.column_header_cell("Catalog Items", justify="center"),
                        rx.table.column_header_cell("Action", justify="center"),
                    )
                ),
                rx.table.body(
                    rx.foreach(
                        AppState.suppliers,
                        lambda s: rx.table.row(
                            rx.table.cell(rx.text(s["supplier_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["supplier_name"], font_weight="600", color=TEXT_PRIMARY, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["contact_person"], color=TEXT_MUTED, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["email"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["phone"], color=TEXT_MUTED, font_size="0.75rem")),
                            rx.table.cell(rx.text(s["address"], color=TEXT_MUTED, font_size="0.75rem", max_width="14rem", is_truncated=True)),
                            rx.table.cell(rx.badge(s["product_count"], " items", variant="outline", size="1"), justify="center"),
                            rx.table.cell(
                                rx.button(
                                    rx.icon(tag="trash-2", size=12, color=RED),
                                    variant="ghost",
                                    size="1",
                                    on_click=lambda: AppState.delete_supplier(s["supplier_id"]),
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

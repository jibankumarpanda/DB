import reflex as rx
from inventory_db.state.state import AppState
from .styles import (
    BG_MAIN,
    BG_SIDEBAR,
    BG_CARD,
    BG_TABLE,
    BORDER,
    TEXT_PRIMARY,
    TEXT_MUTED,
    GREEN,
    RED,
    AMBER,
    BLUE,
)


def sidebar_item(label: str, view_id: str, icon_tag: str, badge: rx.Var = None) -> rx.Component:
    """Render a persistent sidebar navigation link."""
    is_active = AppState.current_view == view_id
    badge_el = rx.cond(
        badge > 0,
        rx.badge(badge, color_scheme="red", variant="solid", size="1"),
        rx.fragment(),
    ) if badge is not None else rx.fragment()

    return rx.button(
        rx.hstack(
            rx.hstack(
                rx.icon(tag=icon_tag, size=16, color=rx.cond(is_active, TEXT_PRIMARY, TEXT_MUTED)),
                rx.text(label, font_size="0.8125rem", font_weight=rx.cond(is_active, "600", "500")),
                spacing="3",
                align="center",
            ),
            badge_el,
            justify="between",
            width="100%",
            align="center",
        ),
        width="100%",
        padding="0.55rem 0.75rem",
        border_radius="0.375rem",
        background_color=rx.cond(is_active, BG_CARD, "transparent"),
        border_left=rx.cond(is_active, "2px solid #FFFFFF", "none"),
        color=rx.cond(is_active, TEXT_PRIMARY, TEXT_MUTED),
        cursor="pointer",
        _hover={"background_color": BG_TABLE, "color": TEXT_PRIMARY},
        on_click=lambda: AppState.set_view(view_id),
    )


def sidebar() -> rx.Component:
    return rx.box(
        rx.vstack(
            # Brand Header
            rx.hstack(
                rx.box(
                    rx.icon(tag="database", size=20, color=GREEN),
                    background_color=BG_CARD,
                    border=f"1px solid {BORDER}",
                    padding="0.45rem",
                    border_radius="0.5rem",
                ),
                rx.vstack(
                    rx.hstack(
                        rx.text("STOCKCAST", font_weight="700", font_size="0.875rem", color=TEXT_PRIMARY, font_family="monospace"),
                        rx.badge("DBMS", color_scheme="green", size="1"),
                        spacing="1",
                        align="center",
                    ),
                    rx.text("Inventory Forecasting DB", font_size="0.6875rem", color=TEXT_MUTED),
                    spacing="0",
                    align="start",
                ),
                padding="1.25rem",
                border_bottom=f"1px solid {BORDER}",
                width="100%",
                align="center",
            ),

            # Navigation Links
            rx.vstack(
                rx.text("CORE SYSTEM", font_size="0.625rem", font_weight="700", color=TEXT_MUTED, padding_x="0.75rem", padding_top="0.5rem"),
                sidebar_item("Dashboard", "dashboard", "layout-dashboard"),
                sidebar_item("Products", "products", "package"),
                sidebar_item("Inventory", "inventory", "boxes"),
                sidebar_item("Sales", "sales", "trending-up"),
                sidebar_item("Forecasting", "forecasting", "line-chart"),

                rx.text("PROCUREMENT & SUPPLY", font_size="0.625rem", font_weight="700", color=TEXT_MUTED, padding_x="0.75rem", padding_top="1rem"),
                sidebar_item("Reorder Alerts", "reorder", "refresh-cw", badge=AppState.critical_stock_count),
                sidebar_item("Purchase Orders", "purchase_orders", "shopping-bag", badge=AppState.pending_pos_count),
                sidebar_item("Suppliers", "suppliers", "truck"),

                rx.text("ANALYTICS & ENGINE", font_size="0.625rem", font_weight="700", color=TEXT_MUTED, padding_x="0.75rem", padding_top="1rem"),
                sidebar_item("Reports & Analytics", "reports", "file-bar-chart"),
                sidebar_item("Database Explorer", "database_explorer", "database"),
                sidebar_item("Settings", "settings", "settings"),
                spacing="1",
                padding="0.75rem",
                width="100%",
                flex="1",
                overflow_y="auto",
            ),

            # Footer
            rx.hstack(
                rx.hstack(
                    rx.box(width="8px", height="8px", border_radius="50%", background_color=GREEN),
                    rx.text("Engine Active", font_size="0.6875rem", color=TEXT_MUTED),
                    spacing="2",
                    align="center",
                ),
                rx.text("Python Reflex", font_size="0.625rem", color=TEXT_MUTED, font_family="monospace"),
                justify="between",
                padding="0.75rem 1rem",
                border_top=f"1px solid {BORDER}",
                width="100%",
                align="center",
            ),
            spacing="0",
            height="100%",
        ),
        width="16rem",
        height="100vh",
        background_color=BG_SIDEBAR,
        border_right=f"1px solid {BORDER}",
        flex_shrink="0",
    )


def header() -> rx.Component:
    return rx.hstack(
        # Search Bar
        rx.hstack(
            rx.icon(tag="search", size=14, color=TEXT_MUTED),
            rx.input(
                placeholder="Global search (products, suppliers, IDs)...",
                value=AppState.global_search,
                on_change=AppState.set_global_search,
                border="none",
                background="transparent",
                color=TEXT_PRIMARY,
                font_size="0.75rem",
                width="18rem",
                _focus={"outline": "none"},
            ),
            background_color=BG_CARD,
            border=f"1px solid {BORDER}",
            border_radius="0.375rem",
            padding="0.25rem 0.6rem",
            align="center",
        ),

        # Right Widgets
        rx.hstack(
            # Date
            rx.hstack(
                rx.icon(tag="calendar", size=13, color=TEXT_MUTED),
                rx.text("Saturday, Nov 28, 2026", font_size="0.75rem", color=TEXT_MUTED),
                background_color=BG_TABLE,
                border=f"1px solid {BORDER}",
                border_radius="0.375rem",
                padding="0.3rem 0.65rem",
                align="center",
            ),

            # Notification Bell
            rx.button(
                rx.box(
                    rx.icon(tag="bell", size=15, color=TEXT_PRIMARY),
                    rx.cond(
                        AppState.critical_stock_count > 0,
                        rx.badge(AppState.critical_stock_count, color_scheme="red", size="1", variant="solid", position="absolute", top="-4px", right="-4px"),
                        rx.fragment(),
                    ),
                    position="relative",
                ),
                background_color=BG_CARD,
                border=f"1px solid {BORDER}",
                padding="0.35rem 0.5rem",
                border_radius="0.375rem",
                cursor="pointer",
                on_click=lambda: AppState.set_view("reorder"),
            ),

            # User Profile
            rx.hstack(
                rx.avatar(fallback="SS", size="1", color_scheme="gray"),
                rx.vstack(
                    rx.text("Shreya Sinha", font_size="0.75rem", font_weight="600", color=TEXT_PRIMARY),
                    rx.hstack(
                        rx.icon(tag="shield-check", size=10, color=GREEN),
                        rx.text("ADMINISTRATOR", font_size="0.5625rem", font_weight="700", color=TEXT_MUTED),
                        spacing="1",
                        align="center",
                    ),
                    spacing="0",
                    align="start",
                ),
                padding_left="0.5rem",
                border_left=f"1px solid {BORDER}",
                align="center",
            ),
            spacing="3",
            align="center",
        ),
        justify="between",
        padding="0.875rem 1.5rem",
        background_color=BG_SIDEBAR,
        border_bottom=f"1px solid {BORDER}",
        width="100%",
        align="center",
    )


def toast_alert() -> rx.Component:
    return rx.cond(
        AppState.toast_open,
        rx.box(
            rx.hstack(
                rx.icon(
                    tag=rx.cond(
                        AppState.toast_type == "success",
                        "check-circle",
                        rx.cond(AppState.toast_type == "error", "alert-octagon", "info"),
                    ),
                    size=16,
                    color=rx.cond(
                        AppState.toast_type == "success",
                        GREEN,
                        rx.cond(AppState.toast_type == "error", RED, BLUE),
                    ),
                ),
                rx.vstack(
                    rx.text(AppState.toast_title, font_weight="600", font_size="0.75rem", color=TEXT_PRIMARY),
                    rx.text(AppState.toast_message, font_size="0.6875rem", color=TEXT_MUTED),
                    spacing="0",
                    align="start",
                ),
                rx.spacer(),
                rx.button(
                    rx.icon(tag="x", size=12, color=TEXT_MUTED),
                    variant="ghost",
                    size="1",
                    on_click=AppState.close_toast,
                ),
                spacing="2",
                align="center",
                width="100%",
            ),
            position="fixed",
            bottom="1.5rem",
            right="1.5rem",
            background_color=BG_CARD,
            border=f"1px solid {BORDER}",
            border_radius="0.5rem",
            padding="0.75rem 1rem",
            box_shadow="0 10px 25px -5px rgba(0, 0, 0, 0.5)",
            max_width="22rem",
            z_index="9999",
        ),
        rx.fragment(),
    )

"""StockCast - Inventory Forecasting Database.

Full-stack Python implementation built with Reflex.
Backend: SQLModel + SQLite
Frontend: Component-driven dark UI matching project SRS specifications.
"""
import reflex as rx

from inventory_db.state.state import AppState
from inventory_db.frontend.styles import BG_MAIN, TEXT_PRIMARY
from inventory_db.frontend.layout import sidebar, header, toast_alert
from inventory_db.frontend.views import (
    dashboard_view,
    products_view,
    inventory_view,
    sales_view,
    forecasting_view,
    reorder_view,
    purchase_orders_view,
    suppliers_view,
    reports_view,
    database_explorer_view,
    settings_view,
)


def index() -> rx.Component:
    """Main application layout dynamically switching active views based on AppState.current_view."""
    return rx.box(
        rx.hstack(
            sidebar(),
            rx.vstack(
                header(),
                rx.box(
                    rx.match(
                        AppState.current_view,
                        ("dashboard", dashboard_view()),
                        ("products", products_view()),
                        ("inventory", inventory_view()),
                        ("sales", sales_view()),
                        ("forecasting", forecasting_view()),
                        ("reorder", reorder_view()),
                        ("purchase_orders", purchase_orders_view()),
                        ("suppliers", suppliers_view()),
                        ("reports", reports_view()),
                        ("database_explorer", database_explorer_view()),
                        ("settings", settings_view()),
                        dashboard_view(),
                    ),
                    flex="1",
                    padding="1.5rem",
                    overflow_y="auto",
                    width="100%",
                ),
                spacing="0",
                height="100vh",
                flex="1",
                overflow="hidden",
            ),
            spacing="0",
            width="100vw",
            height="100vh",
            background_color=BG_MAIN,
            color=TEXT_PRIMARY,
        ),
        toast_alert(),
        background_color=BG_MAIN,
        min_height="100vh",
        width="100%",
    )


app = rx.App(
    theme=rx.theme(
        appearance="dark",
        has_background=True,
        accent_color="gray",
    ),
    style={
        "background_color": BG_MAIN,
        "color": TEXT_PRIMARY,
        "font_family": "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    },
)

app.add_page(
    index,
    route="/",
    title="StockCast - Inventory Forecasting Database",
    on_load=AppState.on_load,
)

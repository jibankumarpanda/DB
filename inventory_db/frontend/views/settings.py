import reflex as rx
from inventory_db.state.state import AppState
from ..styles import (
    BG_CARD,
    BG_TABLE,
    BORDER,
    TEXT_PRIMARY,
    TEXT_MUTED,
    RED,
    BTN_RED_STYLE,
    CARD_STYLE,
)


def settings_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.box(
            rx.vstack(
                rx.text("System Settings & Database Maintenance", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Academic demonstration controls, database re-initialization, and business policy configurations.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Database Management Box
        rx.box(
            rx.vstack(
                rx.text("Database Maintenance & Re-initialization", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text(
                    "Click below to drop all SQLite tables and re-populate the pristine academic demonstration dataset (22 products across 6 categories, 8 suppliers, 40+ sales, and initial purchase orders).",
                    font_size="0.75rem",
                    color=TEXT_MUTED,
                ),
                rx.button(
                    rx.hstack(rx.icon(tag="rotate-ccw", size=14), rx.text("Reset Database to Seed Data")),
                    style=BTN_RED_STYLE,
                    on_click=AppState.reset_to_seed,
                ),
                spacing="3",
                align="start",
            ),
            style=CARD_STYLE,
            width="100%",
        ),
        spacing="4",
        width="100%",
    )

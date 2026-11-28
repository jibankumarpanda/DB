import reflex as rx

# Theme Palette (Strict Dark Enterprise SaaS Theme)
BG_MAIN = "#090B0F"
BG_SIDEBAR = "#0D1016"
BG_CARD = "#151922"
BG_TABLE = "#11151C"
BORDER = "#272D37"
TEXT_PRIMARY = "#FFFFFF"
TEXT_MUTED = "#9CA3AF"
GREEN = "#16A34A"
RED = "#DC2626"
AMBER = "#F59E0B"
BLUE = "#3B82F6"

# Button style dictionaries
BTN_WHITE_STYLE = {
    "background_color": "#FFFFFF",
    "color": "#090B0F",
    "font_weight": "600",
    "padding": "0.5rem 1rem",
    "border_radius": "0.375rem",
    "font_size": "0.8125rem",
    "cursor": "pointer",
    "_hover": {"background_color": "#E5E7EB"},
}

BTN_GREEN_STYLE = {
    "background_color": "#16A34A",
    "color": "#FFFFFF",
    "font_weight": "600",
    "padding": "0.5rem 1rem",
    "border_radius": "0.375rem",
    "font_size": "0.8125rem",
    "cursor": "pointer",
    "_hover": {"background_color": "#15803D"},
}

BTN_RED_STYLE = {
    "background_color": "#DC2626",
    "color": "#FFFFFF",
    "font_weight": "600",
    "padding": "0.5rem 1rem",
    "border_radius": "0.375rem",
    "font_size": "0.8125rem",
    "cursor": "pointer",
    "_hover": {"background_color": "#B91C1C"},
}

BTN_SECONDARY_STYLE = {
    "background_color": "#151922",
    "border": f"1px solid {BORDER}",
    "color": "#9CA3AF",
    "font_weight": "500",
    "padding": "0.5rem 1rem",
    "border_radius": "0.375rem",
    "font_size": "0.8125rem",
    "cursor": "pointer",
    "_hover": {"background_color": "#272D37", "color": "#FFFFFF"},
}

CARD_STYLE = {
    "background_color": BG_CARD,
    "border": f"1px solid {BORDER}",
    "border_radius": "0.75rem",
    "padding": "1.25rem",
}

INPUT_STYLE = {
    "background_color": BG_TABLE,
    "border": f"1px solid {BORDER}",
    "color": TEXT_PRIMARY,
    "border_radius": "0.375rem",
    "font_size": "0.8125rem",
    "_focus": {"border_color": "#FFFFFF", "outline": "none"},
}

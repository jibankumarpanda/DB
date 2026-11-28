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
    BTN_WHITE_STYLE,
    CARD_STYLE,
    INPUT_STYLE,
)


def forecasting_view() -> rx.Component:
    return rx.vstack(
        # Header Banner
        rx.box(
            rx.vstack(
                rx.text("Demand Forecasting & Mathematical Projections", font_size="1.25rem", font_weight="700", color=TEXT_PRIMARY),
                rx.text("Moving average demand velocity estimation using SQLite historical sales records.", font_size="0.75rem", color=TEXT_MUTED),
                spacing="1",
                align="start",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Controls & Generator Form
        rx.box(
            rx.vstack(
                rx.text("Forecast Model Parameters", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.grid(
                    rx.vstack(
                        rx.text("Target Product SKU", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(
                            ["PRD-EL-01", "PRD-EL-02", "PRD-EL-03", "PRD-EL-04", "PRD-HC-01", "PRD-HC-02", "PRD-HC-03", "PRD-HC-04", "PRD-GR-01", "PRD-GR-02", "PRD-GR-03", "PRD-CL-01", "PRD-CL-02", "PRD-HK-01", "PRD-HK-02", "PRD-OF-01", "PRD-OF-02", "PRD-PC-01"],
                            value=AppState.fc_product_id,
                            on_change=AppState.set_fc_product_id,
                            style=INPUT_STYLE,
                            width="100%",
                        ),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Forecast Horizon", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(
                            ["7_DAYS", "30_DAYS", "90_DAYS", "6_MONTHS"],
                            value=AppState.fc_period,
                            on_change=AppState.set_fc_period,
                            style=INPUT_STYLE,
                            width="100%",
                        ),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Lookback Window (Days)", font_size="0.75rem", color=TEXT_MUTED),
                        rx.select(
                            ["14", "30", "60", "90"],
                            value=AppState.fc_lookback.to_string(),
                            on_change=AppState.set_fc_lookback,
                            style=INPUT_STYLE,
                            width="100%",
                        ),
                        spacing="1",
                        align="start",
                    ),
                    rx.vstack(
                        rx.text("Execute Model", font_size="0.75rem", color=TEXT_MUTED),
                        rx.button(
                            rx.hstack(rx.icon(tag="play", size=14), rx.text("Generate Forecast")),
                            style=BTN_WHITE_STYLE,
                            width="100%",
                            on_click=AppState.run_forecast,
                        ),
                        spacing="1",
                        align="start",
                    ),
                    columns="4",
                    spacing="3",
                    width="100%",
                ),
                rx.cond(
                    AppState.fc_error != "",
                    rx.callout(AppState.fc_error, icon="triangle_alert", color_scheme="red", size="1"),
                    rx.fragment(),
                ),
                spacing="3",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Forecast Visualization Chart (SRS 3.2.2.3)
        rx.box(
            rx.vstack(
                rx.text("Historical Sales vs. Predicted Demand", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.recharts.bar_chart(
                    rx.recharts.bar(data_key="Historical Sales", fill=BLUE, radius=[4, 4, 0, 0]),
                    rx.recharts.bar(data_key="Predicted Demand", fill=GREEN, radius=[4, 4, 0, 0]),
                    rx.recharts.x_axis(data_key="name", stroke=TEXT_MUTED),
                    rx.recharts.y_axis(stroke=TEXT_MUTED),
                    rx.recharts.cartesian_grid(stroke_dasharray="3 3", stroke=BORDER),
                    rx.recharts.tooltip(),
                    rx.recharts.legend(),
                    data=AppState.forecast_chart_data,
                    width="100%",
                    height=260,
                ),
                spacing="3",
                width="100%",
            ),
            style=CARD_STYLE,
            width="100%",
        ),

        # Forecast History Table
        rx.box(
            rx.vstack(
                rx.text("Historical Forecast Projections Log", font_size="0.875rem", font_weight="700", color=TEXT_PRIMARY),
                rx.table.root(
                    rx.table.header(
                        rx.table.row(
                            rx.table.column_header_cell("Forecast ID"),
                            rx.table.column_header_cell("Product Name"),
                            rx.table.column_header_cell("Horizon"),
                            rx.table.column_header_cell("Historical Window"),
                            rx.table.column_header_cell("Projected Demand", justify="end"),
                            rx.table.column_header_cell("Daily Velocity", justify="end"),
                            rx.table.column_header_cell("Confidence", justify="end"),
                            rx.table.column_header_cell("Generated Date"),
                        )
                    ),
                    rx.table.body(
                        rx.foreach(
                            AppState.forecasts,
                            lambda f: rx.table.row(
                                rx.table.cell(rx.text(f["forecast_id"], font_family="monospace", font_weight="700", color=TEXT_PRIMARY, font_size="0.75rem")),
                                rx.table.cell(rx.text(f["product_name"], font_weight="500", color=TEXT_PRIMARY, font_size="0.75rem")),
                                rx.table.cell(rx.badge(f["forecast_period"], variant="outline", size="1")),
                                rx.table.cell(rx.text(f["historical_period"], color=TEXT_MUTED, font_size="0.75rem")),
                                rx.table.cell(rx.text(f["predicted_demand"], " units", font_family="monospace", font_weight="700", color=GREEN, font_size="0.8125rem"), justify="end"),
                                rx.table.cell(rx.text(f["daily_average"], font_family="monospace", color=TEXT_MUTED, font_size="0.75rem"), justify="end"),
                                rx.table.cell(rx.text(f["confidence_score"], "%", font_family="monospace", font_weight="700", color=BLUE, font_size="0.75rem"), justify="end"),
                                rx.table.cell(rx.text(f["generated_at"], color=TEXT_MUTED, font_size="0.6875rem")),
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

# Production Dashboard Module (Odoo 16)

This module provides a suite of production dashboards for SISMODE, designed to be modular, scalable, and compatible with Odoo 16, 17, 18, and 19.

## Structure

The module follows a component-based architecture using Odoo's OWL framework.

```
production_dashboard_module_16/
├── static/
│   ├── src/
│   │   ├── js/
│   │   │   ├── shared/              # Shared utilities and components
│   │   │   │   ├── dashboard_utils.js   # Chart.js helpers, formatters, AI hooks
│   │   │   │   ├── dashboard_layout.js  # Main layout component (sidebar, nav)
│   │   │   │   └── datasources_config.js # (Planned) Central data mapping
│   │   │   ├── management/          # Dashboard specific logic
│   │   │   ├── design/
│   │   │   └── ... (other dashboards)
│   │   ├── xml/
│   │   │   ├── shared/              # Shared templates
│   │   │   ├── dashboard_management/ # Dashboard specific templates
│   │   │   └── ...
│   │   └── scss/
│   │       └── dashboard_theme.scss # Global styles and variables
├── views/
│   ├── dashboard_actions.xml        # Client actions definitions
│   └── dashboard_menus.xml          # Menu structure
└── __manifest__.py
```

## Adding a New Dashboard

1.  **Create JS Component**:
    *   Create `static/src/js/new_area/dashboard_new_area.js`.
    *   Extend `Component`.
    *   Import and use `DashboardLayout`.
    *   Register the action: `registry.category("actions").add("dashboard_new_area_action", DashboardNewArea);`.

2.  **Create XML Template**:
    *   Create `static/src/xml/dashboard_new_area/dashboard_new_area.xml`.
    *   Wrap content in `<DashboardLayout activeArea="'new_area'">`.
    *   Use shared CSS classes like `.kpi-card`, `.dashboard-card`.

3.  **Register Assets**:
    *   Add the new JS and XML files to `web.assets_backend` in `__manifest__.py`.

4.  **Define Action and Menu**:
    *   Add `<record id="dashboard_new_area_action" ...>` in `views/dashboard_actions.xml`. **Important**: The `tag` must match the registry key (e.g., `dashboard_new_area_action`).
    *   Add `<menuitem ... action="dashboard_new_area_action"/>` in `views/dashboard_menus.xml`.

## Shared Utilities (`dashboard_utils.js`)

*   **`loadChartJs()`**: Dynamically loads Chart.js if not present.
*   **`createLineChart(ref, config)`**: Helper to create consistent line charts.
*   **`createDoughnutChart(ref, config)`**: Helper to create consistent doughnut charts.
*   **`COLORS`**: Standardized color palette (primary, success, warning, danger, info).

## Data Binding

Currently, dashboards use mock data in their `loadData()` methods. To connect to real data:

1.  Inject `orm` service: `this.orm = useService("orm");`.
2.  Replace mock assignments with `await this.orm.call(...)`.
3.  Update `state` with the fetched results.

## AI Integration

A placeholder `runAiAnalysis()` exists in `dashboard_utils.js`. This can be expanded to call an Odoo controller that interfaces with an AI service (e.g., OpenAI, local LLM) to analyze the dashboard data.

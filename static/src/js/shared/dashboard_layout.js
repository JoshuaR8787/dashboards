/** @odoo-module */

import { Component, useState } from "@odoo/owl";
import { DashboardFooter } from "./dashboard_footer";
import { UserBadge } from "./user_badge";
import { DashboardPagination } from "./dashboard_pagination";
import { ChartActions } from "./chart_actions";
import { ChartConfigModal } from "./modals/chart_config_modal";
import { ChartInfoModal } from "./modals/chart_info_modal";
import { AIModal } from "./modals/ai_modal";
import { HeaderComponent } from "./components/header";
import { FilterToolbar } from "./components/filter_toolbar";
import { KpiCard } from "./components/kpi_card";
import { ChartContainer } from "./components/chart_container";
import { DashboardTable } from "./components/dashboard_table";
import { AlertPanel } from "./components/alert_panel";

export class DashboardLayout extends Component {
    setup() {
        this.state = useState({
            showAdvancedPanel: false,
            filters: this.initializeFilters(),
        });
    }

    initializeFilters() {
        const filters = {
            date_from: "",
            date_to: "",
            production_line: "all",
            category: "all",
            shift: "all",
            machine: "all",
        };

        // If filterConfig is provided, use it to initialize defaults
        if (this.props.filterConfig && this.props.filterConfig.groups) {
            this.props.filterConfig.groups.forEach(group => {
                group.fields.forEach(field => {
                    if (field.defaultValue !== undefined) {
                        filters[field.name] = field.defaultValue;
                    } else if (field.type === 'checkbox' || field.type === 'switch') {
                        filters[field.name] = false;
                    } else if (field.type === 'select') {
                        filters[field.name] = field.options && field.options.length > 0 ? field.options[0].value : "all";
                    } else {
                        filters[field.name] = "";
                    }
                });
            });
        }
        return filters;
    }

    getFieldDef(fieldName) {
        if (!this.props.filterConfig || !this.props.filterConfig.groups) return null;
        for (const group of this.props.filterConfig.groups) {
            const field = group.fields.find(f => f.name === fieldName);
            if (field) return field;
        }
        return null;
    }

    onQuickFilterChange(fieldName, value) {
        this.state.filters[fieldName] = value;
        if (this.props.onFilterChange) {
            this.props.onFilterChange({ type: 'quick', field: fieldName, value: value, allFilters: this.state.filters });
        }
    }

    onBasicFilterChange(ev) {
        const { name, value, type, checked } = ev.target;
        const val = type === 'checkbox' ? checked : value;
        this.onQuickFilterChange(name, val);
    }

    onToggleAdvancedFilters() {
        this.state.showAdvancedPanel = !this.state.showAdvancedPanel;
    }

    onApplyFilters() {
        if (this.props.onFilterChange) {
            this.props.onFilterChange({ type: 'advanced', values: this.state.filters });
        }
        this.state.showAdvancedPanel = false;
    }

    onResetFilters() {
        this.state.filters = this.initializeFilters();
        if (this.props.onFilterChange) {
            this.props.onFilterChange({ type: 'advanced', values: this.state.filters });
        }
    }

    // New methods for Config, Info, AI and Pagination
    setPage(page) {
        this.state.currentPage = page;
        // Trigger data reload for the new page if needed
    }

    openConfig(chartId) {
        this.state.activeChartId = chartId;
        this.state.showConfigPanel = true;
    }

    closeConfig() {
        this.state.showConfigPanel = false;
        this.state.activeChartId = null;
    }

    openInfo(chartId, info) {
        this.state.activeChartId = chartId;
        this.state.activeInfo = info;
        this.state.showInfoModal = true;
    }

    closeInfo() {
        this.state.showInfoModal = false;
        this.state.activeInfo = null;
        this.state.activeChartId = null;
    }

    openAIModal(chartId) {
        this.state.activeChartId = chartId;
        this.state.showAIModal = true;
    }

    closeAIModal() {
        this.state.showAIModal = false;
        this.state.activeChartId = null;
    }

    onImport() {
        console.log("Importing data...");
    }

    onExport() {
        console.log("Exporting data...");
    }

    onSaveView() {
        if (this.props.onSaveView) {
            this.props.onSaveView(this.state.filters);
        }
    }

    onDismissAlert(alertId) {
        this.state.alerts = this.state.alerts.filter(a => a.id !== alertId);
    }
}

DashboardLayout.components = {
    DashboardFooter,
    UserBadge,
    DashboardPagination,
    ChartActions,
    ChartConfigModal,
    ChartInfoModal,
    AIModal,
    HeaderComponent,
    FilterToolbar,
    KpiCard,
    ChartContainer,
    DashboardTable,
    AlertPanel
};

DashboardLayout.template = "production_dashboard_module_16.DashboardLayout";
DashboardLayout.props = {
    activeArea: { type: String, optional: true },
    activeSection: { type: String, optional: true },
    sidebarItems: { type: Array, optional: true },
    onSectionChange: { type: Function, optional: true },
    showBackButton: { type: Boolean, optional: true },
    onReturnToMain: { type: Function, optional: true },
    onFilterChange: { type: Function, optional: true },
    onSaveView: { type: Function, optional: true },
    alerts: { type: Array, optional: true },
    showConfigPanel: { type: Boolean, optional: true },
    showInfoModal: { type: Boolean, optional: true },
    showAIModal: { type: Boolean, optional: true },
    activeChartId: { optional: true },
    activeChartData: { optional: true },
    activeInfo: { optional: true },
    onCloseConfig: { type: Function, optional: true },
    onCloseInfo: { type: Function, optional: true },
    onCloseAI: { type: Function, optional: true },
    filterConfig: { type: Object, optional: true },
    slots: { type: Object, optional: true },
};

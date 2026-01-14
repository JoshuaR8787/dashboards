/** @odoo-module */

import { Component, useState, onError, onWillStart, onMounted, onWillUnmount } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

// Import shared components for child classes to inherit
import { ErrorBoundary } from "./error_boundary";
import { DashboardPagination } from "./dashboard_pagination";
import { DashboardLayout } from "./dashboard_layout";
import { ChartConfigModal } from "./modals/chart_config_modal";
import { ChartInfoModal } from "./modals/chart_info_modal";
import { AIModal } from "./modals/ai_modal";
import { KPIHistoryModal } from "./modals/kpi_history_modal";
import { KpiCard } from "./components/kpi_card";
import { ChartContainer } from "./components/chart_container";

export class DashboardBase extends Component {
    // Static components that all child dashboards can inherit via ...DashboardBase.components
    static components = {
        DashboardLayout,
        ErrorBoundary,
        DashboardPagination,
        ChartConfigModal,
        ChartInfoModal,
        AIModal,
        KPIHistoryModal,
        KpiCard,
        ChartContainer
    };

    setup() {
        this.dataService = useService("dashboard_data");
        this.actionService = useService("action");

        this.state = useState({
            loading: true,
            error: null,
            showConfigPanel: false,
            showInfoModal: false,
            showAIModal: false,
            activeChartId: null,
            activeInfo: null,
            currentPage: 1,
            activeSection: 'overview',
            alerts: [],
        });

        // Resilience Layer: Catch rendering errors in the subtree
        onError((error) => {
            console.error("DashboardBase caught a subtree error:", error);
            this.state.error = "Error crítico en la interfaz: " + (error.message || "Error desconocido");
            this.state.loading = false;
        });

        onWillStart(async () => {
            await this.loadUserConfig();
        });

        onMounted(() => {
            this.startAlertPolling();
            // Call loadDashboardData if defined by child class
            if (typeof this.loadDashboardData === 'function') {
                this.loadDashboardData();
            }
        });

        onWillUnmount(() => {
            this.stopAlertPolling();
        });

        // Bind methods
        this.onSectionChange = this.onSectionChange.bind(this);
        this.onFilterChange = this.onFilterChange.bind(this);
        this.openConfig = this.openConfig.bind(this);
        this.closeConfig = this.closeConfig.bind(this);
        this.openInfo = this.openInfo.bind(this);
        this.closeInfo = this.closeInfo.bind(this);
        this.openAIModal = this.openAIModal.bind(this);
        this.closeAIModal = this.closeAIModal.bind(this);
        this.setPage = this.setPage.bind(this);
        this.exportToCSV = this.exportToCSV.bind(this);
        this.exportToPDF = this.exportToPDF.bind(this);
        this.saveView = this.saveView.bind(this);
    }

    async loadUserConfig() {
        if (!this.state.activeArea) return;
        try {
            const result = await this.dataService.getConfig(this.state.activeArea);
            if (result.status === 'success') {
                // Apply saved filters or layout preferences
                console.log("Loaded user config:", result.config);
                this.applyConfig(result.config);
            }
        } catch (error) {
            console.error("Failed to load user config:", error);
        }
    }

    applyConfig(config) {
        if (config && config.filters) {
            Object.assign(this.state.filters, config.filters);
            // Reload data with new filters
            if (this.loadDashboardData) {
                this.loadDashboardData();
            }
        }
    }

    async saveView() {
        if (!this.state.activeArea) return;
        try {
            const config = {
                filters: this.state.filters || {},
                // Add other preferences here
            };
            await this.dataService.saveConfig(this.state.activeArea, config);
            // Show notification?
        } catch (error) {
            console.error("Failed to save user config:", error);
        }
    }

    startAlertPolling() {
        this.alertTimer = setInterval(async () => {
            try {
                const result = await this.dataService.getAlerts(this.state.activeArea);
                if (result.status === 'success') {
                    this.state.alerts = result.alerts;
                }
            } catch (error) {
                console.error("Failed to fetch alerts:", error);
            }
        }, 30000); // Check every 30 seconds
    }

    stopAlertPolling() {
        if (this.alertTimer) {
            clearInterval(this.alertTimer);
        }
    }

    /**
     * Adaptive Validation: Checks if the component state is valid for rendering.
     * Prevents "Blank Screen" by ensuring critical properties exist.
     */
    validateState(requiredProps = []) {
        const missing = requiredProps.filter(p => this.state[p] === undefined);
        if (missing.length > 0) {
            console.error("State Validation Failed. Missing:", missing);
            this.state.error = `Error de consistencia: Faltan datos críticos (${missing.join(", ")})`;
            return false;
        }
        return true;
    }

    onSectionChange(sectionId) {
        if (sectionId === 'return_main') {
            this.actionService.doAction("production_dashboard_module_16.dashboard_management_action");
            return;
        }
        this.state.activeSection = sectionId;
    }

    onFilterChange(filter) {
        console.log("Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    openConfig(chartId) {
        this.state.activeChartId = chartId;
        this.state.showConfigPanel = true;
    }

    closeConfig() {
        this.state.showConfigPanel = false;
    }

    openInfo(chartId, info) {
        this.state.activeInfo = info;
        this.state.showInfoModal = true;
    }

    closeInfo() {
        this.state.showInfoModal = false;
    }

    openAIModal(chartId, chartData = null) {
        // If no data provided, try to extract from Chart.js instance
        if (!chartData || (chartData && Object.keys(chartData).length === 1 && chartData.chartId)) {
            const canvas = document.querySelector(`canvas[data-chart-id="${chartId}"]`);
            if (canvas) {
                const chart = window.Chart.getChart(canvas);
                if (chart && chart.data) {
                    // Extract data from Chart.js instance
                    chartData = {
                        labels: chart.data.labels,
                        datasets: chart.data.datasets.map(ds => ({
                            label: ds.label,
                            data: ds.data
                        }))
                    };
                    console.log(`[Dashboard] Extracted data from Chart.js for ${chartId}:`, chartData);
                }
            }
        }

        this.state.activeChartId = chartId;
        this.state.activeChartData = chartData;
        this.state.showAIModal = true;
    }

    closeAIModal() {
        this.state.showAIModal = false;
    }

    setPage(page) {
        this.state.currentPage = page;
        if (this.loadData) {
            this.loadData();
        }
    }

    exportToCSV(data, filename = 'export.csv') {
        if (!data || data.length === 0) {
            console.warn("No data to export");
            return;
        }

        // Generate CSV content
        const headers = Object.keys(data[0]).join(",");
        const rows = data.map(row => Object.values(row).join(","));
        const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");

        // Create download link
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    exportToPDF(elementId) {
        console.log("Export to PDF triggered for:", elementId);
        // Placeholder for PDF export logic.
        // In a real implementation, we might use html2canvas + jspdf or window.print()
        window.print();
    }

    /**
     * Standardized chart rendering helper.
     * @param {HTMLCanvasElement} canvas 
     * @param {Object} config - Chart.js configuration or shorthand
     */
    renderChart(canvas, config) {
        if (!canvas || !config || typeof window.Chart === 'undefined') return;

        // Add chart ID as data attribute for later retrieval
        if (config.chartId) {
            canvas.setAttribute('data-chart-id', config.chartId);
        }

        const existingChart = window.Chart.getChart(canvas);
        if (existingChart) {
            existingChart.destroy();
        }

        // Handle shorthand configuration from Dashboard sub-classes
        if (config.type && config.labels) {
            new window.Chart(canvas, {
                type: config.type,
                data: {
                    labels: config.labels,
                    datasets: config.datasets || [{
                        data: config.data,
                        backgroundColor: config.colors,
                        label: config.label
                    }]
                },
                options: config.options || {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
    }
}

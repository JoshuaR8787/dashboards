/** @odoo-module */

import { Component, useState, onError } from "@odoo/owl";

export class DashboardBase extends Component {
    setup() {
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
        });

        // Resilience Layer: Catch rendering errors in the subtree
        onError((error) => {
            console.error("DashboardBase caught a subtree error:", error);
            this.state.error = "Error crítico en la interfaz: " + (error.message || "Error desconocido");
            this.state.loading = false;
        });

        // Bind methods to ensure correct 'this' context when called from templates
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

    openAIModal(chartId) {
        this.state.activeChartId = chartId;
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
}

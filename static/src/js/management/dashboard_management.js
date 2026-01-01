/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { MANAGEMENT_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { KPIHistoryModal } from "../shared/modals/kpi_history_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardManagement extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = MANAGEMENT_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            ordersApproved: 0,
            newDesigns: 0,
            ropeViolations: 0,
            activeProjects: 0,
            deliveryOnTimePct: 0,
            deliveryEfficiencyPct: 0,
            productionValueDay: 0,
            showKPIModal: false,
            kpiModalTitle: '',
            kpiModalData: [],
            kpiModalLabels: []
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartProduccionRef = useRef("chartProduccionRef");
        this.chartOEERef = useRef("chartOEERef");

        onWillStart(async () => {
            await loadChartJs();
        });

        onMounted(async () => {
            this.startRealTimeUpdates();
        });

        onWillUnmount(() => {
            this.stopRealTimeUpdates();
        });
    }

    async loadData(filters = {}) {
        this.state.loading = true;
        this.state.error = null;
        try {
            const kpiData = await this.dashboardData.fetchData('/simulation/api/iv_mg_kpis');
            if (kpiData) {
                this.state.ordersApproved = kpiData.ordersApproved || 0;
                this.state.newDesigns = kpiData.newDesigns || 0;
                this.state.ropeViolations = kpiData.ropeViolations || 0;
                this.state.activeProjects = kpiData.activeProjects || 0;
            }

            const perfData = await this.dashboardData.fetchData('/simulation/api/iv_mg_delivery_performance');
            if (perfData) {
                this.state.deliveryOnTimePct = perfData.on_time_pct || 0;
                this.state.deliveryEfficiencyPct = perfData.efficiency_pct || 0;
            }

            const prodValue = await this.dashboardData.fetchData('/simulation/api/iv_mg_production_value');
            if (prodValue) {
                this.state.productionValueDay = prodValue.value || 0;
            }

            this.renderProductionTrendChart();
        } catch (e) {
            console.error("Error refreshing management data", e);
            this.state.error = "Error al cargar datos de gestión: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_mg_kpis', 5000, (data) => {
            this.state.ordersApproved = data.ordersApproved || 0;
            this.state.newDesigns = data.newDesigns || 0;
            this.state.ropeViolations = data.ropeViolations || 0;
            this.state.activeProjects = data.activeProjects || 0;
        }, filters);

        // Poll Performance
        this.dashboardData.startPolling('/simulation/api/iv_mg_delivery_performance', 5000, (data) => {
            this.state.deliveryOnTimePct = data.on_time_pct || 0;
            this.state.deliveryEfficiencyPct = data.efficiency_pct || 0;
        }, filters);

        // Poll Production Value
        this.dashboardData.startPolling('/simulation/api/iv_mg_production_value', 5000, (data) => {
            this.state.productionValueDay = data.value || 0;
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    onKPIClick(kpiName, title) {
        // Simulated historical data for drill-down
        const labels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
        const data = Array.from({ length: 6 }, () => Math.floor(Math.random() * 100));

        this.state.kpiModalTitle = `Histórico: ${title}`;
        this.state.kpiModalData = data;
        this.state.kpiModalLabels = labels;
        this.state.showKPIModal = true;
    }

    closeKPIModal() {
        this.state.showKPIModal = false;
    }

    renderProductionTrendChart() {
        const ctx = document.getElementById('productionTrendChart');
        if (!ctx) return;

        const existingChart = window.Chart.getChart(ctx);
        if (existingChart) existingChart.destroy();

        new window.Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'],
                datasets: [{
                    label: 'Real',
                    data: [65, 59, 80, 81, 56, 55, 40],
                    borderColor: '#3b82f6',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(59, 130, 246, 0.1)'
                }, {
                    label: 'Meta',
                    data: [70, 70, 70, 70, 70, 70, 70],
                    borderColor: '#94a3b8',
                    borderDash: [5, 5],
                    tension: 0,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                },
                scales: {
                    y: { beginAtZero: true, grid: { borderDash: [2, 4] } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardManagement.template = "production_dashboard_module_16.DashboardManagement";
DashboardManagement.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    KPIHistoryModal,
    ErrorBoundary
};

registry.category("actions").add("dashboard_management_action", DashboardManagement);

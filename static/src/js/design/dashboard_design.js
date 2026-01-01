/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { DESIGN_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardDesign extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = DESIGN_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_disenos_nuevos: 0,
            kpi_aprobaciones_pendientes: 0,
            kpi_muestras_activas: 0,
            kpi_revisiones_calidad: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartTendenciaRef = useRef("chartTendenciaRef");
        this.chartCategoriaRef = useRef("chartCategoriaRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_design_kpis');
            if (kpis) {
                this.state.kpi_disenos_nuevos = kpis.new_designs || 0;
                this.state.kpi_aprobaciones_pendientes = kpis.pending_approvals || 0;
                this.state.kpi_muestras_activas = kpis.active_samples || 0;
                this.state.kpi_revisiones_calidad = kpis.quality_reviews || 0;
            }

            const trend = await this.dashboardData.fetchData('/simulation/api/iv_design_trend');
            if (trend) {
                this.updateTrendChart(this.chartTendenciaRef, trend);
            }

            const categories = await this.dashboardData.fetchData('/simulation/api/iv_design_categories');
            if (categories) {
                this.updateCategoryChart(this.chartCategoriaRef, categories);
            }
        } catch (e) {
            console.error("Error loading design data", e);
            this.state.error = "Error al cargar datos de diseño: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_design_kpis', 5000, (data) => {
            this.state.kpi_disenos_nuevos = data.new_designs || 0;
            this.state.kpi_aprobaciones_pendientes = data.pending_approvals || 0;
            this.state.kpi_muestras_activas = data.active_samples || 0;
            this.state.kpi_revisiones_calidad = data.quality_reviews || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_design_trend', 5000, (data) => {
            this.updateTrendChart(this.chartTendenciaRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_design_categories', 10000, (data) => {
            this.updateCategoryChart(this.chartCategoriaRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateTrendChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            createLineChart(chartRef, {
                labels: data.labels,
                datasets: [{ label: 'Diseños', data: data.values, color: COLORS.primary }],
                legend: false
            });
        }
    }

    updateCategoryChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            createDoughnutChart(chartRef, {
                labels: data.labels,
                data: data.values,
                colors: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.info]
            });
        }
    }

    onFilterChange(filter) {
        console.log("Design Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardDesign.template = "production_dashboard_module_16.DashboardDesign";
DashboardDesign.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_design_action", DashboardDesign);

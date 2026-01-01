/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { ENLISTMENT_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardEnlistment extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = ENLISTMENT_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_ordenes_alistadas: 0,
            kpi_tiempo_promedio: 0,
            kpi_eficiencia: 0,
            kpi_pendientes: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartTiempoRef = useRef("chartTiempoRef");
        this.chartEficienciaRef = useRef("chartEficienciaRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_enl_kpis');
            if (kpis) {
                this.state.kpi_ordenes_alistadas = kpis.enlisted_orders || 0;
                this.state.kpi_tiempo_promedio = kpis.avg_time_hours || 0;
                this.state.kpi_eficiencia = kpis.efficiency_pct || 0;
                this.state.kpi_pendientes = kpis.pending_orders || 0;
            }

            const timeTrend = await this.dashboardData.fetchData('/simulation/api/iv_enl_time_trend');
            if (timeTrend) {
                this.updateTimeChart(this.chartTiempoRef, timeTrend);
            }

            const efficiency = await this.dashboardData.fetchData('/simulation/api/iv_enl_daily_efficiency');
            if (efficiency) {
                this.updateEfficiencyChart(this.chartEficienciaRef, efficiency);
            }
        } catch (e) {
            console.error("Error loading enlistment data", e);
            this.state.error = "Error al cargar datos de alistamiento: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_enl_kpis', 5000, (data) => {
            this.state.kpi_ordenes_alistadas = data.enlisted_orders || 0;
            this.state.kpi_tiempo_promedio = data.avg_time_hours || 0;
            this.state.kpi_eficiencia = data.efficiency_pct || 0;
            this.state.kpi_pendientes = data.pending_orders || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_enl_time_trend', 5000, (data) => {
            this.updateTimeChart(this.chartTiempoRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_enl_daily_efficiency', 10000, (data) => {
            this.updateEfficiencyChart(this.chartEficienciaRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateTimeChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            createLineChart(chartRef, {
                labels: data.labels,
                datasets: [{ label: 'Horas', data: data.values, color: COLORS.primary }],
                legend: false
            });
        }
    }

    updateEfficiencyChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            new window.Chart(chartRef.el, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: [{ label: 'Eficiencia %', data: data.values, backgroundColor: COLORS.success }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, max: 100, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    onFilterChange(filter) {
        console.log("Enlistment Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardEnlistment.template = "production_dashboard_module_16.DashboardEnlistment";
DashboardEnlistment.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_enlistment_action", DashboardEnlistment);

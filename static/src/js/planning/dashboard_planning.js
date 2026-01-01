/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { PLANNING_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardPlanning extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = PLANNING_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_ordenes_planificadas: 0,
            kpi_cumplimiento: 0,
            kpi_capacidad_utilizada: 0,
            kpi_retrasos: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartCumplimientoRef = useRef("chartCumplimientoRef");
        this.chartCargaRef = useRef("chartCargaRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_plan_kpis');
            if (kpis) {
                this.state.kpi_ordenes_planificadas = kpis.planned_orders || 0;
                this.state.kpi_cumplimiento = kpis.fulfillment_pct || 0;
                this.state.kpi_capacidad_utilizada = kpis.capacity_used_pct || 0;
                this.state.kpi_retrasos = kpis.delayed_orders || 0;
            }

            const fulfillment = await this.dashboardData.fetchData('/simulation/api/iv_plan_weekly_fulfillment');
            if (fulfillment) {
                this.updateFulfillmentChart(this.chartCumplimientoRef, fulfillment);
            }

            const areaLoad = await this.dashboardData.fetchData('/simulation/api/iv_plan_area_load');
            if (areaLoad) {
                this.updateLoadChart(this.chartCargaRef, areaLoad);
            }
        } catch (e) {
            console.error("Error loading planning data", e);
            this.state.error = "Error al cargar datos de planificación: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_plan_kpis', 5000, (data) => {
            this.state.kpi_ordenes_planificadas = data.planned_orders || 0;
            this.state.kpi_cumplimiento = data.fulfillment_pct || 0;
            this.state.kpi_capacidad_utilizada = data.capacity_used_pct || 0;
            this.state.kpi_retrasos = data.delayed_orders || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_plan_weekly_fulfillment', 5000, (data) => {
            this.updateFulfillmentChart(this.chartCumplimientoRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_plan_area_load', 10000, (data) => {
            this.updateLoadChart(this.chartCargaRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateFulfillmentChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.on_time_values;
            chartInstance.update();
        } else {
            createLineChart(chartRef, {
                labels: data.labels,
                datasets: [{ label: 'Cumplimiento %', data: data.on_time_values, color: COLORS.success, fill: true }],
                legend: false
            });
        }
    }

    updateLoadChart(chartRef, data) {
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
                    datasets: [{ label: 'Horas', data: data.values, backgroundColor: COLORS.primary }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    onFilterChange(filter) {
        console.log("Planning Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardPlanning.template = "production_dashboard_module_16.DashboardPlanning";
DashboardPlanning.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_planning_action", DashboardPlanning);

/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { MAINTENANCE_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardMaintenance extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = MAINTENANCE_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_manten_preventivo: 0,
            kpi_manten_correctivo: 0,
            kpi_disponibilidad: 0,
            kpi_ordenes_abiertas: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartMantenimientoRef = useRef("chartMantenimientoRef");
        this.chartDisponibilidadRef = useRef("chartDisponibilidadRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_maint_kpis');
            if (kpis) {
                this.state.kpi_manten_preventivo = kpis.preventive_count || 0;
                this.state.kpi_manten_correctivo = kpis.corrective_count || 0;
                this.state.kpi_disponibilidad = kpis.availability_pct || 0;
                this.state.kpi_ordenes_abiertas = kpis.open_orders || 0;
            }

            const stats = await this.dashboardData.fetchData('/simulation/api/iv_maint_monthly_stats');
            if (stats) {
                this.updateMaintChart(this.chartMantenimientoRef, stats);
            }

            const availability = await this.dashboardData.fetchData('/simulation/api/iv_maint_availability_trend');
            if (availability) {
                this.updateAvailabilityChart(this.chartDisponibilidadRef, availability);
            }
        } catch (e) {
            console.error("Error loading maintenance data", e);
            this.state.error = "Error al cargar datos de mantenimiento: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_maint_kpis', 5000, (data) => {
            this.state.kpi_manten_preventivo = data.preventive_count || 0;
            this.state.kpi_manten_correctivo = data.corrective_count || 0;
            this.state.kpi_disponibilidad = data.availability_pct || 0;
            this.state.kpi_ordenes_abiertas = data.open_orders || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_maint_monthly_stats', 5000, (data) => {
            this.updateMaintChart(this.chartMantenimientoRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_maint_availability_trend', 10000, (data) => {
            this.updateAvailabilityChart(this.chartDisponibilidadRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateMaintChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.preventive_values;
            chartInstance.update();
        } else {
            new window.Chart(chartRef.el, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: [{ label: 'Mantenimientos', data: data.preventive_values, backgroundColor: COLORS.primary }]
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

    updateAvailabilityChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            createLineChart(chartRef, {
                labels: data.labels,
                datasets: [{ label: 'Disponibilidad %', data: data.values, color: COLORS.success }],
                legend: false
            });
        }
    }

    onFilterChange(filter) {
        console.log("Maintenance Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardMaintenance.template = "production_dashboard_module_16.DashboardMaintenance";
DashboardMaintenance.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_maintenance_action", DashboardMaintenance);

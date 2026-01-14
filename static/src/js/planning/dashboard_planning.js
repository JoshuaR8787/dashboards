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
import { AIModal } from "../shared/modals/ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";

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
            fulfillmentData: null,
            areaLoadData: null
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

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

            this.state.fulfillmentData = await this.dashboardData.fetchData('/simulation/api/iv_plan_weekly_fulfillment');
            this.state.areaLoadData = await this.dashboardData.fetchData('/simulation/api/iv_plan_area_load');
        } catch (e) {
            console.error("Error loading planning data", e);
            this.state.error = "Error al cargar datos de planificación: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    onKPIAction(kpiId, action) {
        switch (action) {
            case 'config':
                this.openConfig(kpiId);
                break;
            case 'info':
                const infoMap = {
                    'planned_orders': { name: 'Órdenes Planificadas', code: 'KPI-PL-001', area: 'Planificación', description: 'Total de órdenes de producción planificadas.', formula: 'COUNT(planned_orders)', source: 'ERP', frequency: 'Diario' },
                    'fulfillment': { name: 'Cumplimiento', code: 'KPI-PL-002', area: 'Planificación', description: 'Porcentaje de cumplimiento de la planificación.', formula: '(Completadas / Planificadas) * 100', source: 'ERP', frequency: 'Diario' },
                    'capacity': { name: 'Capacidad Utilizada', code: 'KPI-PL-003', area: 'Planificación', description: 'Porcentaje de capacidad instalada utilizada.', formula: '(Carga / Capacidad) * 100', source: 'ERP', frequency: 'Diario' },
                    'delays': { name: 'Retrasos Detectados', code: 'KPI-PL-004', area: 'Planificación', description: 'Total de órdenes con retraso respecto al plan.', formula: 'COUNT(delayed_orders)', source: 'ERP', frequency: 'Diario' }
                };
                this.openInfo(kpiId, infoMap[kpiId]);
                break;
            case 'ai':
                this.openAIModal(kpiId);
                break;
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
            this.state.fulfillmentData = data;
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_plan_area_load', 10000, (data) => {
            this.state.areaLoadData = data;
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateFulfillmentChart(canvas, data) {
        if (!canvas || !data || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(canvas);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.on_time_values;
            chartInstance.update();
        } else {
            createLineChart(canvas, {
                labels: data.labels,
                datasets: [{ label: 'Cumplimiento %', data: data.on_time_values, color: COLORS.success, fill: true }],
                legend: false
            });
        }
    }

    updateLoadChart(canvas, data) {
        if (!canvas || !data || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(canvas);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            new window.Chart(canvas, {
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
    AIModal,
    ErrorBoundary,
    KpiCard,
    ChartContainer
};
registry.category("actions").add("dashboard_planning_action", DashboardPlanning);

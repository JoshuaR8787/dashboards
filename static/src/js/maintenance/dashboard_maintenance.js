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
import { AIModal } from "../shared/modals/ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";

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
            maintStats: null,
            availabilityTrend: null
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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_maint_kpis');
            if (kpis) {
                this.state.kpi_manten_preventivo = kpis.preventive_count || 0;
                this.state.kpi_manten_correctivo = kpis.corrective_count || 0;
                this.state.kpi_disponibilidad = kpis.availability_pct || 0;
                this.state.kpi_ordenes_abiertas = kpis.open_orders || 0;
            }

            this.state.maintStats = await this.dashboardData.fetchData('/simulation/api/iv_maint_monthly_stats');
            this.state.availabilityTrend = await this.dashboardData.fetchData('/simulation/api/iv_maint_availability_trend');
        } catch (e) {
            console.error("Error loading maintenance data", e);
            this.state.error = "Error al cargar datos de mantenimiento: " + e.message;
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
                    'preventive': { name: 'Manten. Preventivo', code: 'KPI-MT-001', area: 'Mantenimiento', description: 'Total de mantenimientos preventivos realizados.', formula: 'COUNT(preventive)', source: 'ERP', frequency: 'Diario' },
                    'corrective': { name: 'Manten. Correctivo', code: 'KPI-MT-002', area: 'Mantenimiento', description: 'Total de mantenimientos correctivos realizados.', formula: 'COUNT(corrective)', source: 'ERP', frequency: 'Diario' },
                    'availability': { name: 'Disponibilidad', code: 'KPI-MT-003', area: 'Mantenimiento', description: 'Porcentaje de disponibilidad de equipos.', formula: '(Disponible / Total) * 100', source: 'ERP', frequency: 'Diario' },
                    'open_orders': { name: 'Órdenes Abiertas', code: 'KPI-MT-004', area: 'Mantenimiento', description: 'Total de órdenes de mantenimiento abiertas.', formula: 'COUNT(open_orders)', source: 'ERP', frequency: 'Diario' }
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
        this.dashboardData.startPolling('/simulation/api/iv_maint_kpis', 5000, (data) => {
            this.state.kpi_manten_preventivo = data.preventive_count || 0;
            this.state.kpi_manten_correctivo = data.corrective_count || 0;
            this.state.kpi_disponibilidad = data.availability_pct || 0;
            this.state.kpi_ordenes_abiertas = data.open_orders || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_maint_monthly_stats', 5000, (data) => {
            this.state.maintStats = data;
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_maint_availability_trend', 10000, (data) => {
            this.state.availabilityTrend = data;
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateMaintChart(canvas, data) {
        if (!canvas || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(canvas);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.preventive_values;
            chartInstance.update();
        } else if (data) {
            new window.Chart(canvas, {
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

    updateAvailabilityChart(canvas, data) {
        if (!canvas || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(canvas);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else if (data) {
            createLineChart(canvas, {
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
    AIModal,
    ErrorBoundary,
    KpiCard,
    ChartContainer
};
registry.category("actions").add("dashboard_maintenance_action", DashboardMaintenance);

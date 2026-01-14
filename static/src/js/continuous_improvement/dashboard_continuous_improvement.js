/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, COLORS, DETAILED_SIDEBAR_ITEMS, createParetoChart } from "../shared/dashboard_utils";
import { CI_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { AIModal } from "../shared/modals/ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";

export class DashboardContinuousImprovement extends DashboardBase {
    setup() {
        super.setup();
        this.orm = useService("orm");
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = CI_FILTERS;

        Object.assign(this.state, {
            date_from: '2025-01-01',
            date_to: '2025-06-30',
            kpi_proyectos_activos: 0,
            kpi_cumplimiento: 0,
            kpi_ahorros: '0k',
            kpi_ac_cerradas: 0,
            nc_list: [],
            paretoData: null,
            reliabilityTrendData: null
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        onWillStart(async () => {
            await loadChartJs();
        });

        onMounted(() => {
            this.startRealTimeUpdates();
        });

        onWillUnmount(() => {
            this.stopRealTimeUpdates();
        });
    }

    onFilterChange(filter) {
        console.log("Continuous Improvement Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async loadData(filters = {}) {
        this.state.loading = true;
        this.state.error = null;
        try {
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_ci_kpis');
            if (kpis) {
                this.state.kpi_proyectos_activos = kpis.active_projects || 0;
                this.state.kpi_cumplimiento = kpis.on_time_pct || 0;
                this.state.kpi_ahorros = `$${(kpis.savings_est / 1000).toFixed(0)}k` || '0k';
                this.state.kpi_ac_cerradas = kpis.closed_actions_pct || 0;
            }

            const ncList = await this.dashboardData.fetchData('/simulation/api/iv_ci_nc_list');
            if (ncList) {
                this.state.nc_list = ncList;
            }

            const paretoData = await this.dashboardData.fetchData('/simulation/api/iv_ci_pareto');
            if (paretoData) {
                this.state.paretoData = paretoData;
            }

            const reliabilityTrend = await this.dashboardData.fetchData('/simulation/api/iv_ci_reliability_trend');
            if (reliabilityTrend) {
                this.state.reliabilityTrendData = reliabilityTrend;
            }
        } catch (e) {
            console.error("Error loading continuous improvement data", e);
            this.state.error = "Error al cargar datos de mejora continua: " + e.message;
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
                    'active_projects': { name: 'Proyectos Activos', code: 'KPI-CI-001', area: 'Mejora Continua', description: 'Total de proyectos de mejora en ejecución.', formula: 'COUNT(projects) WHERE state = active', source: 'ERP', frequency: 'Diario' },
                    'compliance': { name: 'Cumplimiento', code: 'KPI-CI-002', area: 'Mejora Continua', description: 'Porcentaje de hitos completados a tiempo.', formula: '(A tiempo / Total) * 100', source: 'ERP', frequency: 'Diario' },
                    'savings': { name: 'Ahorros Est.', code: 'KPI-CI-003', area: 'Finanzas', description: 'Ahorros estimados generados por proyectos de mejora.', formula: 'SUM(savings_est)', source: 'ERP', frequency: 'Mensual' },
                    'closed_actions': { name: 'AC Cerradas', code: 'KPI-CI-004', area: 'Mejora Continua', description: 'Porcentaje de acciones correctivas cerradas.', formula: '(Cerradas / Total) * 100', source: 'ERP', frequency: 'Diario' }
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
        this.dashboardData.startPolling('/simulation/api/iv_ci_kpis', 5000, (data) => {
            if (data) {
                this.state.kpi_proyectos_activos = data.active_projects || 0;
                this.state.kpi_cumplimiento = data.on_time_pct || 0;
                this.state.kpi_ahorros = `$${(data.savings_est / 1000).toFixed(0)}k` || '0k';
                this.state.kpi_ac_cerradas = data.closed_actions_pct || 0;
            }
        }, filters);

        // Poll NC List
        this.dashboardData.startPolling('/simulation/api/iv_ci_nc_list', 5000, (data) => {
            if (data) this.state.nc_list = data;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_ci_pareto', 5000, (data) => {
            if (data) {
                this.state.paretoData = data;
            }
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_ci_reliability_trend', 5000, (data) => {
            if (data) {
                this.state.reliabilityTrendData = data;
            }
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    renderDefectParetoChart(canvas) {
        if (!canvas) return;

        canvas.setAttribute('data-chart-id', 'defect_pareto');

        const existingChart = window.Chart.getChart(canvas);
        if (existingChart) existingChart.destroy();

        createParetoChart(canvas, {
            labels: this.state.paretoData.labels,
            data: this.state.paretoData.data,
            lineData: this.state.paretoData.lineData
        });
    }

    renderReliabilityChart(canvas) {
        if (!this.state.reliabilityTrendData || !canvas) return;
        const data = this.state.reliabilityTrendData;
        const existingChart = window.Chart.getChart(canvas);
        if (existingChart) {
            existingChart.data.labels = data.labels;
            existingChart.data.datasets[0].data = data.values;
            existingChart.update();
        } else {
            new window.Chart(canvas, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Confiabilidad',
                        data: data.values,
                        backgroundColor: '#f97316',
                        borderRadius: 4,
                        barPercentage: 0.6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, min: 90, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }
}

DashboardContinuousImprovement.template = "production_dashboard_module_16.DashboardContinuousImprovement";
DashboardContinuousImprovement.components = {
    DashboardLayout,
    ErrorBoundary,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    AIModal,
    KpiCard,
    ChartContainer
};

registry.category("actions").add("dashboard_continuous_improvement_action", DashboardContinuousImprovement);

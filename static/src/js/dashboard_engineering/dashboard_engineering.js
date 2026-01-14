/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { ENGINEERING_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { AIModal } from "../shared/modals/ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";

export class DashboardEngineering extends DashboardBase {
    setup() {
        super.setup();
        this.orm = useService("orm");
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = ENGINEERING_FILTERS;

        Object.assign(this.state, {
            kpi_1: 0,
            kpi_2: 0,
            kpi_3: 0,
            lead_time_stats: { avg_hours: 0 },
            gauge_value: 0,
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
        console.log("Engineering Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async loadData(filters = {}) {
        this.state.loading = true;
        this.state.error = null;
        try {
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_prod_eng_kpis');
            if (kpis) {
                this.state.kpi_1 = kpis.sla_compliance || 0;
                this.state.kpi_2 = kpis.tests_on_time || 0;
                this.state.kpi_3 = kpis.commercial_base_coverage || 0;
            }

            const leadTime = await this.dashboardData.fetchData('/simulation/api/iv_prod_lead_time_stats');
            if (leadTime) {
                this.state.lead_time_stats = { avg_hours: leadTime.avg_hours || 0 };
            }

            const accuracy = await this.dashboardData.fetchData('/simulation/api/iv_prod_conversion_accuracy');
            if (accuracy) {
                this.state.gauge_value = accuracy.accuracy_pct || 0;
            }

            // Charts rendered via onRender prop
        } catch (e) {
            console.error("Error loading engineering data", e);
            this.state.error = "Error al cargar datos de ingeniería: " + e.message;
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
                    'sla_requests': { name: 'SLA Solicitudes', code: 'KPI-EN-001', area: 'Ingeniería', description: 'Porcentaje de solicitudes atendidas dentro del SLA.', formula: '(Atendidas / Total) * 100', source: 'ERP', frequency: 'Diario' },
                    'tests_on_time': { name: 'Pruebas a Tiempo', code: 'KPI-EN-002', area: 'Ingeniería', description: 'Porcentaje de pruebas realizadas a tiempo.', formula: '(Pruebas OK / Total) * 100', source: 'ERP', frequency: 'Diario' },
                    'commercial_base': { name: 'Base Comercial', code: 'KPI-EN-003', area: 'Ingeniería', description: 'Porcentaje de base comercial completada.', formula: '(Completada / Total) * 100', source: 'ERP', frequency: 'Diario' },
                    'avg_lead_time': { name: 'Lead Time Promedio', code: 'KPI-EN-004', area: 'Ingeniería', description: 'Tiempo promedio de respuesta en horas.', formula: 'AVG(Lead Time)', source: 'ERP', frequency: 'Diario' }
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
        this.dashboardData.startPolling('/simulation/api/iv_prod_eng_kpis', 5000, (data) => {
            if (data) {
                this.state.kpi_1 = data.sla_compliance || 0;
                this.state.kpi_2 = data.tests_on_time || 0;
                this.state.kpi_3 = data.commercial_base_coverage || 0;
            }
        }, filters);

        // Poll Lead Time
        this.dashboardData.startPolling('/simulation/api/iv_prod_lead_time_stats', 5000, (data) => {
            if (data) {
                this.state.lead_time_stats = { avg_hours: data.avg_hours || 0 };
            }
        }, filters);

        // Poll Accuracy
        this.dashboardData.startPolling('/simulation/api/iv_prod_conversion_accuracy', 5000, (data) => {
            if (data) {
                this.state.gauge_value = data.accuracy_pct || 0;
                this.renderGaugeChart();
            }
        }, filters);

        // Poll Efficiency Trend
        this.dashboardData.startPolling('/simulation/api/iv_prod_efficiency_trend', 10000, (data) => {
            if (data) {
                this.state.efficiencyTrendData = data;
            }
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    renderEfficiencyTrendChart(canvas, data = null) {
        if (!canvas) return;
        const ctx = canvas;
        const existingChart = window.Chart.getChart(ctx);

        const chartData = data || {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            values: [85, 88, 82, 90, 87, 92]
        };

        if (existingChart) {
            existingChart.data.labels = chartData.labels;
            existingChart.data.datasets[0].data = chartData.values;
            existingChart.update();
        } else {
            new window.Chart(ctx, {
                type: 'line',
                data: {
                    labels: chartData.labels,
                    datasets: [{
                        label: 'Eficiencia',
                        data: chartData.values,
                        borderColor: '#3b82f6',
                        tension: 0.4,
                        fill: true,
                        backgroundColor: 'rgba(59, 130, 246, 0.1)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, max: 100, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    renderGaugeChart(canvas) {
        if (!canvas) return;

        canvas.setAttribute('data-chart-id', 'efficiency_trend');

        const ctx = canvas;
        const existingChart = window.Chart.getChart(ctx);
        if (existingChart) {
            existingChart.data.datasets[0].data = [this.state.gauge_value, 100 - this.state.gauge_value];
            existingChart.update();
        } else {
            new window.Chart(ctx, {
                type: 'doughnut',
                data: {
                    datasets: [{
                        data: [this.state.gauge_value, 100 - this.state.gauge_value],
                        backgroundColor: ['#10b981', '#f1f5f9'],
                        circumference: 180,
                        rotation: 270,
                        borderWidth: 0,
                        cutout: '80%'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { tooltip: { enabled: false }, legend: { display: false } }
                }
            });
        }
    }
}

DashboardEngineering.template = "production_dashboard_module_16.DashboardEngineering";
DashboardEngineering.components = {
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
registry.category("actions").add("dashboard_engineering_action", DashboardEngineering);
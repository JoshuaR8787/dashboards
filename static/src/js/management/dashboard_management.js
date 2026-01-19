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
import { AIModal } from "../shared/modals/ai_modal";
import { KPIHistoryModal } from "../shared/modals/kpi_history_modal";
import { ErrorBoundary } from "../shared/error_boundary";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";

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
            // === ENDPOINT 1: Financial Balance & Operating Margin ===
            // Uses: dsh_Balance_Financiero_Margen_Operativo
            // Maps to: /production_dashboard/api/dsh_Balance_Financiero_Margen_Operativo
            const financialData = await this.dashboardData.fetchData(
                '/production_dashboard/api/dsh_Balance_Financiero_Margen_Operativo',
                filters
            );

            if (financialData && financialData.ok) {
                const data = financialData.data;
                // KPIs from financial balance
                this.state.productionValueDay = data.ventas || 0;
                this.state.deliveryEfficiencyPct = data.margen_operativo || 0;
                // Additional financial metrics
                this.state.throughput = data.throughput || 0;
                this.state.operatingCosts = data.gastos_fijos + data.gastos_variables || 0;
            }

            // === ENDPOINT 2: Commercial Conversion ===
            // Uses: dsh_bi_conversion_comercial
            // Maps to: /production_dashboard/api/dsh_bi_conversion_comercial
            const conversionData = await this.dashboardData.fetchData(
                '/production_dashboard/api/dsh_bi_conversion_comercial',
                filters
            );

            if (conversionData && conversionData.ok) {
                // KPIs from commercial conversion
                this.state.deliveryOnTimePct = conversionData.data.on_time_pct || 0;
                this.state.newDesigns = conversionData.data.conversions || 0;
            }

            // === ENDPOINT 3: Throughput per OP ===
            // Uses: dsh_truput_op
            // Maps to: /production_dashboard/api/dsh_truput_op
            const truputData = await this.dashboardData.fetchData(
                '/production_dashboard/api/dsh_truput_op',
                filters
            );

            if (truputData && truputData.ok) {
                const data = truputData.data;
                // KPIs from throughput
                this.state.ordersApproved = data.value || 0;
                this.state.activeProjects = Array.isArray(data) ? data.length : 0;
            }

            // === LEGACY FALLBACK (for backward compatibility) ===
            // These will be mapped via dashboard_data_service.js ENDPOINT_MAP
            // iv_mg_kpis → dsh_Balance_Financiero_Margen_Operativo
            // iv_mg_delivery_performance → dsh_bi_conversion_comercial  
            // iv_mg_production_value → dsh_truput_op

            // Charts will now be rendered automatically via ChartContainer's onRender prop
        } catch (e) {
            console.error("Error refreshing management data", e);
            this.state.error = "Error al cargar datos de gestión: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        // loadData is already called manually if needed or via startRealTimeUpdates(filters)
        // Let's keep it but ensure we don't spam.
        // Actually, startPolling already does an initial fetch. 
        // So we can just call startPolling.

        const POLLING_INTERVAL = 60000; // 60 seconds for heavy real data

        // === Poll Financial Balance (dsh_Balance_Financiero_Margen_Operativo) ===
        this.dashboardData.startPolling(
            '/production_dashboard/api/dsh_Balance_Financiero_Margen_Operativo',
            POLLING_INTERVAL,
            (response) => {
                if (response && response.ok) {
                    const data = response.data;
                    this.state.productionValueDay = data.ventas || 0;
                    this.state.deliveryEfficiencyPct = data.margen_operativo || 0;
                    this.state.throughput = data.throughput || 0;
                    this.state.operatingCosts = data.gastos_fijos + data.gastos_variables || 0;
                }
            },
            filters
        );

        // === Poll Commercial Conversion (dsh_bi_conversion_comercial) ===
        this.dashboardData.startPolling(
            '/production_dashboard/api/dsh_bi_conversion_comercial',
            POLLING_INTERVAL,
            (response) => {
                if (response && response.ok) {
                    this.state.deliveryOnTimePct = response.data.on_time_pct || 0;
                    this.state.newDesigns = response.data.conversions || 0;
                }
            },
            filters
        );

        // === Poll Throughput per OP (dsh_truput_op) ===
        this.dashboardData.startPolling(
            '/production_dashboard/api/dsh_truput_op',
            POLLING_INTERVAL,
            (response) => {
                if (response && response.ok) {
                    const data = response.data;
                    this.state.ordersApproved = data.value || 0;
                    this.state.activeProjects = Array.isArray(data) ? data.length : 0;
                }
            },
            filters
        );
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

    onKPIAction(kpiId, action) {
        switch (action) {
            case 'config':
                this.openConfig(kpiId);
                break;
            case 'info':
                // Fetch info based on kpiId
                const infoMap = {
                    'orders_approved': { name: 'Órdenes Aprobadas', code: 'KPI-MG-001', area: 'Gestión', description: 'Total de órdenes de producción aprobadas.', formula: 'COUNT(orders) WHERE state = approved', source: 'ERP', frequency: 'Diario' },
                    'new_designs': { name: 'Nuevos Diseños', code: 'KPI-MG-002', area: 'Diseño', description: 'Total de nuevos diseños creados.', formula: 'COUNT(designs)', source: 'ERP', frequency: 'Diario' },
                    'rope_violations': { name: 'Violaciones de Cuerda', code: 'KPI-MG-003', area: 'Producción', description: 'Alertas de violaciones en la secuencia de producción.', formula: 'COUNT(violations)', source: 'Sensores', frequency: 'Real-time' },
                    'active_projects': { name: 'Proyectos Activos', code: 'KPI-MG-004', area: 'Gestión', description: 'Total de proyectos en ejecución.', formula: 'COUNT(projects) WHERE state = active', source: 'ERP', frequency: 'Diario' },
                    'delivery_compliance': { name: 'Cumplimiento de Entrega', code: 'KPI-MG-005', area: 'Logística', description: 'Porcentaje de pedidos entregados a tiempo.', formula: '(A tiempo / Total) * 100', source: 'ERP', frequency: 'Diario' },
                    'daily_prod_value': { name: 'Valor Producción Diaria', code: 'KPI-MG-006', area: 'Finanzas', description: 'Valor monetario de la producción diaria.', formula: 'SUM(unidades * precio)', source: 'ERP', frequency: 'Diario' }
                };
                this.openInfo(kpiId, infoMap[kpiId]);
                break;
            case 'ai':
                this.openAIModal(kpiId);
                break;
        }
    }

    closeKPIModal() {
        this.state.showKPIModal = false;
    }

    renderProductionTrendChart(canvas) {
        if (!canvas) return;

        canvas.setAttribute('data-chart-id', 'production_trend');

        const existingChart = window.Chart.getChart(canvas);
        if (existingChart) existingChart.destroy();

        new window.Chart(canvas, {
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

    renderLoadDistributionChart(canvas) {
        if (!canvas) return;

        canvas.setAttribute('data-chart-id', 'load_distribution');

        const existingChart = window.Chart.getChart(canvas);
        if (existingChart) existingChart.destroy();

        new window.Chart(canvas, {
            type: 'bar',
            data: {
                labels: ['Corte', 'Costura', 'Ensamblaje', 'Control Calidad', 'Empaque'],
                datasets: [{
                    label: 'Carga Actual (%)',
                    data: [85, 92, 78, 95, 60],
                    backgroundColor: [
                        'rgba(161, 18, 39, 0.7)',
                        'rgba(161, 18, 39, 0.7)',
                        'rgba(161, 18, 39, 0.7)',
                        'rgba(161, 18, 39, 0.7)',
                        'rgba(161, 18, 39, 0.7)'
                    ],
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { callback: value => value + '%' } },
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
    AIModal,
    KPIHistoryModal,
    ErrorBoundary,
    KpiCard,
    ChartContainer
};

registry.category("actions").add("dashboard_management_action", DashboardManagement);

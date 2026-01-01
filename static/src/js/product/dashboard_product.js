/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createDoughnutChart, createLineChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { PRODUCT_DEV_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardProduct extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = PRODUCT_DEV_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_productos_activos: 0,
            kpi_lanzamientos: 0,
            kpi_en_desarrollo: 0,
            kpi_aprobados: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartProductosRef = useRef("chartProductosRef");
        this.chartDesarrolloRef = useRef("chartDesarrolloRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_pd_kpis');
            if (kpis) {
                this.state.kpi_productos_activos = kpis.active_products || 0;
                this.state.kpi_lanzamientos = kpis.launches || 0;
                this.state.kpi_en_desarrollo = kpis.in_development || 0;
                this.state.kpi_aprobados = kpis.approved || 0;
            }

            const categories = await this.dashboardData.fetchData('/simulation/api/iv_pd_category_dist');
            if (categories) {
                this.updateCategoryChart(this.chartProductosRef, categories);
            }

            const launches = await this.dashboardData.fetchData('/simulation/api/iv_pd_launches_trend');
            if (launches) {
                this.updateLaunchesChart(this.chartDesarrolloRef, launches);
            }
        } catch (e) {
            console.error("Error loading product data", e);
            this.state.error = "Error al cargar datos de producto: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_pd_kpis', 5000, (data) => {
            this.state.kpi_productos_activos = data.active_products || 0;
            this.state.kpi_lanzamientos = data.launches || 0;
            this.state.kpi_en_desarrollo = data.in_development || 0;
            this.state.kpi_aprobados = data.approved || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_pd_category_dist', 10000, (data) => {
            this.updateCategoryChart(this.chartProductosRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_pd_launches_trend', 5000, (data) => {
            this.updateLaunchesChart(this.chartDesarrolloRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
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

    updateLaunchesChart(chartRef, data) {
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
                    datasets: [{ label: 'Productos', data: data.values, backgroundColor: COLORS.primary }]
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
        console.log("Product Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardProduct.template = "production_dashboard_module_16.DashboardProduct";
DashboardProduct.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_product_action", DashboardProduct);

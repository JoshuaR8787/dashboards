/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { RAW_MATERIALS_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardRawMaterials extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = RAW_MATERIALS_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_stock_total: 0,
            kpi_valor_inventario: 0,
            kpi_rotacion: 0,
            kpi_quiebres_stock: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartStockRef = useRef("chartStockRef");
        this.chartConsumoRef = useRef("chartConsumoRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_rmt_kpis');
            if (kpis) {
                this.state.kpi_stock_total = kpis.total_inventory || 0;
                this.state.kpi_valor_inventario = kpis.monthly_consumption || 0;
                this.state.kpi_rotacion = kpis.low_stock_count || 0;
                this.state.kpi_quiebres_stock = kpis.pending_orders || 0;
            }

            const inventoryDist = await this.dashboardData.fetchData('/simulation/api/iv_rmt_inventory_dist');
            if (inventoryDist) {
                this.updateStockChart(this.chartStockRef, inventoryDist);
            }

            const consumptionTrend = await this.dashboardData.fetchData('/simulation/api/iv_rmt_consumption_trend');
            if (consumptionTrend) {
                this.updateConsumptionChart(this.chartConsumoRef, consumptionTrend);
            }
        } catch (e) {
            console.error("Error loading raw materials data", e);
            this.state.error = "Error al cargar datos de materia prima: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_rmt_kpis', 5000, (data) => {
            this.state.kpi_stock_total = data.total_inventory || 0;
            this.state.kpi_valor_inventario = data.monthly_consumption || 0;
            this.state.kpi_rotacion = data.low_stock_count || 0;
            this.state.kpi_quiebres_stock = data.pending_orders || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_rmt_inventory_dist', 5000, (data) => {
            this.updateStockChart(this.chartStockRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_rmt_consumption_trend', 10000, (data) => {
            this.updateConsumptionChart(this.chartConsumoRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateStockChart(chartRef, data) {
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
                colors: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.info, COLORS.danger]
            });
        }
    }

    updateConsumptionChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            createLineChart(chartRef, {
                labels: data.labels,
                datasets: [{ label: 'Consumo', data: data.values, color: COLORS.warning }],
                legend: false
            });
        }
    }

    onFilterChange(filter) {
        console.log("Raw Materials Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardRawMaterials.template = "production_dashboard_module_16.DashboardRawMaterials";
DashboardRawMaterials.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_raw_materials_action", DashboardRawMaterials);

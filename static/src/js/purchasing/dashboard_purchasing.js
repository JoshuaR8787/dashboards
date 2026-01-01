/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { ChartActions } from "../shared/chart_actions";
import { DashboardBase } from "../shared/dashboard_base";
import { loadChartJs, createLineChart, COLORS, DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";
import { PURCHASING_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardPagination } from "../shared/dashboard_pagination";
import { ChartConfigModal } from "../shared/modals/chart_config_modal";
import { ChartInfoModal } from "../shared/modals/chart_info_modal";
import { ChartAIModal } from "../shared/modals/chart_ai_modal";
import { ErrorBoundary } from "../shared/error_boundary";

export class DashboardPurchasing extends DashboardBase {
    setup() {
        super.setup();
        this.actionService = useService("action");
        this.dashboardData = useService("dashboard_data");
        this.filterConfig = PURCHASING_FILTERS;

        Object.assign(this.state, {
            currentDate: new Date().toLocaleDateString(),
            kpi_ordenes_compra: 0,
            kpi_por_recibir: 0,
            kpi_gasto_mensual: 0,
            kpi_proveedores_activos: 0,
        });

        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;

        // Chart refs
        this.chartComprasRef = useRef("chartComprasRef");
        this.chartProveedoresRef = useRef("chartProveedoresRef");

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
            const kpis = await this.dashboardData.fetchData('/simulation/api/iv_pur_kpis');
            if (kpis) {
                this.state.kpi_ordenes_compra = kpis.purchase_orders || 0;
                this.state.kpi_por_recibir = kpis.to_receive || 0;
                this.state.kpi_gasto_mensual = kpis.monthly_spend || 0;
                this.state.kpi_proveedores_activos = kpis.active_suppliers || 0;
            }

            const spendTrend = await this.dashboardData.fetchData('/simulation/api/iv_pur_spend_trend');
            if (spendTrend) {
                this.updateSpendChart(this.chartComprasRef, spendTrend);
            }

            const supplierDist = await this.dashboardData.fetchData('/simulation/api/iv_pur_supplier_dist');
            if (supplierDist) {
                this.updateSupplierChart(this.chartProveedoresRef, supplierDist);
            }
        } catch (e) {
            console.error("Error loading purchasing data", e);
            this.state.error = "Error al cargar datos de compras: " + e.message;
        } finally {
            this.state.loading = false;
        }
    }

    startRealTimeUpdates(filters = {}) {
        this.loadData(filters);
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/iv_pur_kpis', 5000, (data) => {
            this.state.kpi_ordenes_compra = data.purchase_orders || 0;
            this.state.kpi_por_recibir = data.to_receive || 0;
            this.state.kpi_gasto_mensual = data.monthly_spend || 0;
            this.state.kpi_proveedores_activos = data.active_suppliers || 0;
        }, filters);

        // Poll Charts
        this.dashboardData.startPolling('/simulation/api/iv_pur_spend_trend', 5000, (data) => {
            this.updateSpendChart(this.chartComprasRef, data);
        }, filters);

        this.dashboardData.startPolling('/simulation/api/iv_pur_supplier_dist', 10000, (data) => {
            this.updateSupplierChart(this.chartProveedoresRef, data);
        }, filters);
    }

    stopRealTimeUpdates() {
        this.dashboardData.stopAllPolling();
    }

    updateSpendChart(chartRef, data) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        const chartInstance = window.Chart.getChart(chartRef.el);
        if (chartInstance) {
            chartInstance.data.labels = data.labels;
            chartInstance.data.datasets[0].data = data.values;
            chartInstance.update();
        } else {
            createLineChart(chartRef, {
                labels: data.labels,
                datasets: [{ label: 'Gasto $', data: data.values, color: COLORS.primary, fill: true }],
                legend: false
            });
        }
    }

    updateSupplierChart(chartRef, data) {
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
                    datasets: [{ label: 'Proveedores', data: data.values, backgroundColor: COLORS.success }]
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
        console.log("Purchasing Filter Changed:", filter);
        this.stopRealTimeUpdates();
        this.startRealTimeUpdates(filter.values);
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardPurchasing.template = "production_dashboard_module_16.DashboardPurchasing";
DashboardPurchasing.components = {
    DashboardLayout,
    ChartActions,
    DashboardPagination,
    ChartConfigModal,
    ChartInfoModal,
    ChartAIModal,
    ErrorBoundary
};
registry.category("actions").add("dashboard_purchasing_action", DashboardPurchasing);

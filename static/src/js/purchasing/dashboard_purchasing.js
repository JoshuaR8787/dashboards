/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createLineChart, createDoughnutChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardPurchasing extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_ordenes_pendientes: { value: 0, trend: 'neutral', percentage: 0 },
            kpi_ahorro_negociacion: { value: 0, trend: 'neutral', percentage: 0, unit: '%' },
            kpi_tiempo_entrega: { value: 0, trend: 'neutral', percentage: 0, unit: 'días' },
        });

        this.ordersChartRef = useRef("ordersChart");
        this.vendorsChartRef = useRef("vendorsChart");
        this.charts = {};

        onWillStart(async () => {
            await loadChartJs();
        });

        onMounted(() => {
            this.startRealTimeUpdates();
        });

        onWillUnmount(() => {
            this.dashboardData.stopAllPolling();
        });
    }

    async startRealTimeUpdates() {
        // Poll KPIs
        this.dashboardData.startPolling(
            "/simulation/api/pu/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_ordenes_pendientes = data.kpi_ordenes_pendientes;
                    this.state.kpi_ahorro_negociacion = data.kpi_ahorro_negociacion;
                    this.state.kpi_tiempo_entrega = data.kpi_tiempo_entrega;
                }
            },
            5000
        );

        // Poll Orders Chart
        this.dashboardData.startPolling(
            "/simulation/api/pu/orders",
            (data) => this.updateOrdersChart(data),
            10000
        );

        // Poll Vendors Chart
        this.dashboardData.startPolling(
            "/simulation/api/pu/vendors",
            (data) => this.updateVendorsChart(data),
            10000
        );
    }

    updateOrdersChart(data) {
        if (!data || !this.ordersChartRef.el) return;

        if (this.charts.orders) {
            this.charts.orders.data.labels = data.labels;
            this.charts.orders.data.datasets = data.datasets.map(ds => ({
                label: ds.label,
                data: ds.data,
                borderColor: ds.color,
                backgroundColor: ds.color + '20',
                tension: 0.4,
                fill: true
            }));
            this.charts.orders.update();
        } else {
            this.charts.orders = createLineChart(this.ordersChartRef.el, {
                labels: data.labels,
                datasets: data.datasets
            });
        }
    }

    updateVendorsChart(data) {
        if (!data || !this.vendorsChartRef.el) return;

        if (this.charts.vendors) {
            this.charts.vendors.data.labels = data.labels;
            this.charts.vendors.data.datasets[0].data = data.data;
            this.charts.vendors.data.datasets[0].backgroundColor = data.colors;
            this.charts.vendors.update();
        } else {
            this.charts.vendors = createDoughnutChart(this.vendorsChartRef.el, {
                labels: data.labels,
                data: data.data,
                colors: data.colors
            });
        }
    }

    onNavigate(view) {
        console.log("Navigating to:", view);
    }
}

DashboardPurchasing.template = "production_dashboard_module_16.DashboardPurchasing";
registry.category("actions").add("dashboard_purchasing_action", DashboardPurchasing);

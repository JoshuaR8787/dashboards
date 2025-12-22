/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createDoughnutChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardRawMaterials extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_stock_disponible: { value: 0, trend: 'neutral', percentage: 0, unit: 'kg' },
            kpi_rotacion_inventario: { value: 0, trend: 'neutral', percentage: 0, unit: 'días' },
            kpi_entregas_tiempo: { value: 0, trend: 'neutral', percentage: 0, unit: '%' },
        });

        this.inventoryChartRef = useRef("inventoryChart");
        this.suppliersChartRef = useRef("suppliersChart");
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
            "/simulation/api/rm/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_stock_disponible = data.kpi_stock_disponible;
                    this.state.kpi_rotacion_inventario = data.kpi_rotacion_inventario;
                    this.state.kpi_entregas_tiempo = data.kpi_entregas_tiempo;
                }
            },
            5000
        );

        // Poll Inventory Chart
        this.dashboardData.startPolling(
            "/simulation/api/rm/inventory",
            (data) => this.updateInventoryChart(data),
            10000
        );

        // Poll Suppliers Chart
        this.dashboardData.startPolling(
            "/simulation/api/rm/suppliers",
            (data) => this.updateSuppliersChart(data),
            10000
        );
    }

    updateInventoryChart(data) {
        if (!data || !this.inventoryChartRef.el) return;

        if (this.charts.inventory) {
            this.charts.inventory.data.labels = data.labels;
            this.charts.inventory.data.datasets = data.datasets.map(ds => ({
                label: ds.label,
                data: ds.data,
                backgroundColor: ds.color,
                borderColor: ds.color,
                borderWidth: 1
            }));
            this.charts.inventory.update();
        } else {
            // Bar chart for inventory levels
            this.charts.inventory = new window.Chart(this.inventoryChartRef.el, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: data.datasets.map(ds => ({
                        label: ds.label,
                        data: ds.data,
                        backgroundColor: ds.color,
                        borderColor: ds.color,
                        borderWidth: 1
                    }))
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom' }
                    },
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
        }
    }

    updateSuppliersChart(data) {
        if (!data || !this.suppliersChartRef.el) return;

        if (this.charts.suppliers) {
            this.charts.suppliers.data.labels = data.labels;
            this.charts.suppliers.data.datasets[0].data = data.data;
            this.charts.suppliers.data.datasets[0].backgroundColor = data.colors;
            this.charts.suppliers.update();
        } else {
            this.charts.suppliers = createDoughnutChart(this.suppliersChartRef.el, {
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

DashboardRawMaterials.template = "production_dashboard_module_16.DashboardRawMaterials";
registry.category("actions").add("dashboard_raw_materials_action", DashboardRawMaterials);

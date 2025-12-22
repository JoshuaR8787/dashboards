/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createLineChart, createDoughnutChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardMaintenance extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_disponibilidad_equipos: { value: 0, trend: 'neutral', percentage: 0, unit: '%' },
            kpi_mtbf: { value: 0, trend: 'neutral', percentage: 0, unit: 'hrs' },
            kpi_cumplimiento_plan: { value: 0, trend: 'neutral', percentage: 0, unit: '%' },
        });

        this.equipmentChartRef = useRef("equipmentChart");
        this.workOrdersChartRef = useRef("workOrdersChart");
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
            "/simulation/api/mt/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_disponibilidad_equipos = data.kpi_disponibilidad_equipos;
                    this.state.kpi_mtbf = data.kpi_mtbf;
                    this.state.kpi_cumplimiento_plan = data.kpi_cumplimiento_plan;
                }
            },
            5000
        );

        // Poll Equipment Chart
        this.dashboardData.startPolling(
            "/simulation/api/mt/equipment",
            (data) => this.updateEquipmentChart(data),
            10000
        );

        // Poll Work Orders Chart
        this.dashboardData.startPolling(
            "/simulation/api/mt/work_orders",
            (data) => this.updateWorkOrdersChart(data),
            10000
        );
    }

    updateEquipmentChart(data) {
        if (!data || !this.equipmentChartRef.el) return;

        if (this.charts.equipment) {
            this.charts.equipment.data.labels = data.labels;
            this.charts.equipment.data.datasets[0].data = data.data;
            this.charts.equipment.data.datasets[0].backgroundColor = data.colors;
            this.charts.equipment.update();
        } else {
            this.charts.equipment = createDoughnutChart(this.equipmentChartRef.el, {
                labels: data.labels,
                data: data.data,
                colors: data.colors
            });
        }
    }

    updateWorkOrdersChart(data) {
        if (!data || !this.workOrdersChartRef.el) return;

        if (this.charts.workOrders) {
            this.charts.workOrders.data.labels = data.labels;
            this.charts.workOrders.data.datasets = data.datasets.map(ds => ({
                label: ds.label,
                data: ds.data,
                borderColor: ds.color,
                backgroundColor: ds.color + '20',
                tension: 0.4,
                fill: true
            }));
            this.charts.workOrders.update();
        } else {
            this.charts.workOrders = createLineChart(this.workOrdersChartRef.el, {
                labels: data.labels,
                datasets: data.datasets
            });
        }
    }

    onNavigate(view) {
        console.log("Navigating to:", view);
    }
}

DashboardMaintenance.template = "production_dashboard_module_16.DashboardMaintenance";
registry.category("actions").add("dashboard_maintenance_action", DashboardMaintenance);

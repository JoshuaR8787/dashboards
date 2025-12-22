/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createDoughnutChart, createLineChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardDesign extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_proyectos_activos: { value: 0, trend: 'neutral', percentage: 0 },
            kpi_diseños_completados: { value: 0, trend: 'neutral', percentage: 0 },
            kpi_tiempo_promedio: { value: '0 días', trend: 'neutral', percentage: 0 },
        });

        this.projectStatusChartRef = useRef("projectStatusChart");
        this.workloadChartRef = useRef("workloadChart");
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
            "/simulation/api/ds/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_proyectos_activos = data.kpi_proyectos_activos;
                    this.state.kpi_diseños_completados = data.kpi_diseños_completados;
                    this.state.kpi_tiempo_promedio = data.kpi_tiempo_promedio;
                }
            },
            5000
        );

        // Poll Project Status Chart
        this.dashboardData.startPolling(
            "/simulation/api/ds/status",
            (data) => this.updateProjectStatusChart(data),
            10000
        );

        // Poll Workload Chart
        this.dashboardData.startPolling(
            "/simulation/api/ds/workload",
            (data) => this.updateWorkloadChart(data),
            10000
        );
    }

    updateProjectStatusChart(data) {
        if (!data || !this.projectStatusChartRef.el) return;

        if (this.charts.projectStatus) {
            this.charts.projectStatus.data.labels = data.labels;
            this.charts.projectStatus.data.datasets[0].data = data.data;
            this.charts.projectStatus.data.datasets[0].backgroundColor = data.colors;
            this.charts.projectStatus.update();
        } else {
            this.charts.projectStatus = createDoughnutChart(this.projectStatusChartRef.el, {
                labels: data.labels,
                data: data.data,
                colors: data.colors
            });
        }
    }

    updateWorkloadChart(data) {
        if (!data || !this.workloadChartRef.el) return;

        // For bar chart, we might need a specific utility or reuse line chart with type 'bar'
        // Since createLineChart is specific, let's use window.Chart directly for Bar if needed, 
        // or adapt createLineChart. For now, I'll assume a Bar chart is desired for workload.

        if (this.charts.workload) {
            this.charts.workload.data.labels = data.labels;
            this.charts.workload.data.datasets = data.datasets;
            this.charts.workload.update();
        } else {
            // Using window.Chart directly for Bar chart as createLineChart is hardcoded to 'line'
            this.charts.workload = new window.Chart(this.workloadChartRef.el, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: data.datasets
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

    onNavigate(view) {
        console.log("Navigating to:", view);
        // Implement navigation logic if needed
    }
}

DashboardDesign.template = "production_dashboard_module_16.DashboardDesign";
registry.category("actions").add("dashboard_design_action", DashboardDesign);

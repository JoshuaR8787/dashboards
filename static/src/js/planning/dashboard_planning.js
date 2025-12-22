/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createLineChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardPlanning extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_cumplimiento_plan: { value: 0, trend: 'neutral', percentage: 0 },
            kpi_ordenes_programadas: { value: 0, trend: 'neutral', percentage: 0 },
            kpi_eficiencia_planificacion: { value: 0, trend: 'neutral', percentage: 0 },
        });

        this.scheduleChartRef = useRef("scheduleChart");
        this.resourcesChartRef = useRef("resourcesChart");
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
            "/simulation/api/pl/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_cumplimiento_plan = data.kpi_cumplimiento_plan;
                    this.state.kpi_ordenes_programadas = data.kpi_ordenes_programadas;
                    this.state.kpi_eficiencia_planificacion = data.kpi_eficiencia_planificacion;
                }
            },
            5000
        );

        // Poll Schedule Chart
        this.dashboardData.startPolling(
            "/simulation/api/pl/schedule",
            (data) => this.updateScheduleChart(data),
            10000
        );

        // Poll Resources Chart
        this.dashboardData.startPolling(
            "/simulation/api/pl/resources",
            (data) => this.updateResourcesChart(data),
            10000
        );
    }

    updateScheduleChart(data) {
        if (!data || !this.scheduleChartRef.el) return;

        if (this.charts.schedule) {
            this.charts.schedule.data.labels = data.labels;
            this.charts.schedule.data.datasets = data.datasets.map(ds => ({
                label: ds.label,
                data: ds.data,
                borderColor: ds.color,
                backgroundColor: ds.color + '20',
                tension: 0.4,
                fill: true
            }));
            this.charts.schedule.update();
        } else {
            this.charts.schedule = createLineChart(this.scheduleChartRef.el, {
                labels: data.labels,
                datasets: data.datasets
            });
        }
    }

    updateResourcesChart(data) {
        if (!data || !this.resourcesChartRef.el) return;

        if (this.charts.resources) {
            this.charts.resources.data.labels = data.labels;
            this.charts.resources.data.datasets[0].data = data.datasets[0].data;
            this.charts.resources.update();
        } else {
            // Bar chart for resource allocation
            this.charts.resources = new window.Chart(this.resourcesChartRef.el, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: data.datasets[0].label,
                        data: data.datasets[0].data,
                        backgroundColor: data.datasets[0].color,
                        borderColor: data.datasets[0].color,
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                callback: function (value) {
                                    return value + '%';
                                }
                            }
                        }
                    }
                }
            });
        }
    }

    onNavigate(view) {
        console.log("Navigating to:", view);
    }
}

DashboardPlanning.template = "production_dashboard_module_16.DashboardPlanning";
registry.category("actions").add("dashboard_planning_action", DashboardPlanning);

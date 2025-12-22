/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, COLORS } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardContinuousImprovement extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            date_from: '2025-01-01',
            date_to: '2025-06-30',

            // KPIs (Initial Placeholders)
            kpi_proyectos_activos: 0,
            kpi_cumplimiento_tiempo: 0,
            kpi_ahorros_estimados: "$0",
            kpi_acciones_cerradas: 0,

            // List Data
            nc_list: []
        });

        // Chart refs
        this.chartProyectosRef = useRef("chartProyectosRef");
        this.chartConfiabilidadRef = useRef("chartConfiabilidadRef");
        this.charts = {};

        onWillStart(async () => {
            await loadChartJs();
        });

        onMounted(async () => {
            await this.initCharts();
            this.startRealTimeUpdates();
        });

        onWillUnmount(() => {
            this.dashboardData.stopAllPolling();
        });
    }

    startRealTimeUpdates() {
        // Poll KPIs every 5 seconds
        this.dashboardData.startPolling('/simulation/api/ci/kpis', 5000, (data) => {
            this.state.kpi_proyectos_activos = data.proyectos_activos.value;
            this.state.kpi_cumplimiento_tiempo = data.cumplimiento_tiempo.value;
            this.state.kpi_ahorros_estimados = data.ahorros_estimados.value;
            this.state.kpi_acciones_cerradas = data.acciones_cerradas.value;
        });

        // Poll NC List every 10 seconds
        this.dashboardData.startPolling('/simulation/api/ci/nc_list', 10000, (data) => {
            this.state.nc_list = data;
        });

        // Poll Charts every 5 seconds
        this.dashboardData.startPolling('/simulation/api/ci/oee_daily', 5000, (data) => {
            this.updateConfiabilidadChart(data);
        });
    }

    async initCharts() {
        if (typeof window.Chart === 'undefined') return;

        // Proyectos por Estado (Static for now, can be simulated later)
        if (this.chartProyectosRef.el) {
            this.charts.proyectos = new window.Chart(this.chartProyectosRef.el, {
                type: 'bar',
                data: {
                    labels: ['En Progreso', 'Completado', 'En Pausa', 'Retrasado'],
                    datasets: [{
                        label: 'Proyectos',
                        data: [65, 45, 12, 8],
                        backgroundColor: '#3b82f6',
                        borderRadius: 4,
                        barPercentage: 0.6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }

        // Confiabilidad (Orange Bar Chart)
        if (this.chartConfiabilidadRef.el) {
            this.charts.confiabilidad = new window.Chart(this.chartConfiabilidadRef.el, {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Confiabilidad',
                        data: [],
                        backgroundColor: '#f97316',
                        borderRadius: 4,
                        barPercentage: 0.6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, min: 60, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    updateConfiabilidadChart(data) {
        if (this.charts.confiabilidad) {
            this.charts.confiabilidad.data.labels = data.map(d => d.date.substring(5)); // MM-DD
            this.charts.confiabilidad.data.datasets[0].data = data.map(d => d.value);
            this.charts.confiabilidad.update();
        }
    }
}

DashboardContinuousImprovement.template = "production_dashboard_module_16.DashboardContinuousImprovement";
registry.category("actions").add("dashboard_continuous_improvement_action", DashboardContinuousImprovement);

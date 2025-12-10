/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, COLORS } from "../shared/dashboard_utils";

export class DashboardContinuousImprovement extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_proyectos_activos: 0,
            kpi_ahorros: 0,
            kpi_eficiencia_mejora: 0,
            kpi_ideas_pendientes: 0,
        });

        // Chart refs
        this.chartProyectosRef = useRef("chartProyectosRef");
        this.chartAhorrosRef = useRef("chartAhorrosRef");

        onWillStart(async () => {
            await loadChartJs();
            await this.loadData();
        });

        onMounted(async () => {
            await this.renderCharts();
        });
    }

    async loadData() {
        // Mock data - replace with actual ORM calls
        this.state.kpi_proyectos_activos = 8;
        this.state.kpi_ahorros = 15000;
        this.state.kpi_eficiencia_mejora = 12;
        this.state.kpi_ideas_pendientes = 5;
    }

    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;

        if (this.chartProyectosRef.el) {
            new window.Chart(this.chartProyectosRef.el, {
                type: 'bar',
                data: {
                    labels: ['T1', 'T2', 'T3', 'T4'],
                    datasets: [{ label: 'Proyectos', data: [6, 8, 7, 8], backgroundColor: COLORS.primary }]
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

        createLineChart(this.chartAhorrosRef, {
            labels: ['T1', 'T2', 'T3', 'T4'],
            datasets: [{ label: 'Ahorros $', data: [12000, 14000, 13500, 15000], color: COLORS.success }],
            legend: false
        });
    }

    onSectionChange(sectionId) {
        this.state.activeSection = sectionId;
    }

    async onRefresh() {
        await this.loadData();
        await this.renderCharts();
    }
}

DashboardContinuousImprovement.template = "production_dashboard_module_16.DashboardContinuousImprovement";
DashboardContinuousImprovement.components = { DashboardLayout };

registry.category("actions").add("dashboard_continuous_improvement_action", DashboardContinuousImprovement);

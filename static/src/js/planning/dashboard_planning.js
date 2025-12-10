/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createDoughnutChart, COLORS } from "../shared/dashboard_utils";

export class DashboardPlanning extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_ordenes_planificadas: 0,
            kpi_cumplimiento: 0,
            kpi_capacidad_utilizada: 0,
            kpi_retrasos: 0,

            // Detailed Data
            entregas_criticas: [],
        });

        // Chart refs
        this.chartCumplimientoRef = useRef("chartCumplimientoRef");
        this.chartCargaRef = useRef("chartCargaRef");
        this.chartCapacidadRef = useRef("chartCapacidadRef");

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
        this.state.kpi_ordenes_planificadas = 45;
        this.state.kpi_cumplimiento = 89;
        this.state.kpi_capacidad_utilizada = 76;
        this.state.kpi_retrasos = 3;

        this.state.entregas_criticas = [
            { op: 'OP-2401', cliente: 'Cliente A', fecha: 'Hoy', urgencia_color: 'danger' },
            { op: 'OP-2402', cliente: 'Cliente B', fecha: 'Mañana', urgencia_color: 'warning' },
            { op: 'OP-2403', cliente: 'Cliente C', fecha: '2 días', urgencia_color: 'info' },
            { op: 'OP-2404', cliente: 'Cliente D', fecha: '3 días', urgencia_color: 'secondary' },
        ];
    }

    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;

        // Cumplimiento Chart (Stacked Bar)
        if (this.chartCumplimientoRef.el) {
            new window.Chart(this.chartCumplimientoRef.el, {
                type: 'bar',
                data: {
                    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
                    datasets: [
                        { label: 'A Tiempo', data: [85, 90, 88, 89], backgroundColor: COLORS.success },
                        { label: 'Con Retraso', data: [15, 10, 12, 11], backgroundColor: COLORS.danger }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { stacked: true, grid: { display: false } },
                        y: { stacked: true, beginAtZero: true, max: 100, grid: { borderDash: [2, 4] } }
                    },
                    plugins: { legend: { position: 'bottom' } }
                }
            });
        }

        // Carga Chart (Bar)
        if (this.chartCargaRef.el) {
            new window.Chart(this.chartCargaRef.el, {
                type: 'bar',
                data: {
                    labels: ['Diseño', 'Corte', 'Impresión', 'Ensamble', 'Empaque'],
                    datasets: [{
                        label: 'Carga %',
                        data: [65, 85, 78, 92, 70],
                        backgroundColor: COLORS.primary,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, max: 100, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }

        // Capacidad Chart (Gauge-style doughnut)
        createDoughnutChart(this.chartCapacidadRef, {
            labels: ['Utilizada', 'Disponible'],
            data: [76, 24],
            colors: [COLORS.primary, '#e9ecef']
        });
        // Note: createDoughnutChart is generic, for gauge style we might need custom options or just use it as is for now.
        // Let's stick to the generic one for consistency, or customize if needed. 
        // The generic one is a full doughnut. If we want gauge, we need custom config.
        // Re-implementing custom gauge here for better visual match:
        if (this.chartCapacidadRef.el) {
            // Destroy if exists (not handled in this simple version but good practice)
            // Re-drawing using window.Chart directly for custom options
            const chart = window.Chart.getChart(this.chartCapacidadRef.el);
            if (chart) chart.destroy();

            new window.Chart(this.chartCapacidadRef.el, {
                type: 'doughnut',
                data: {
                    labels: ['Utilizada', 'Disponible'],
                    datasets: [{
                        data: [76, 24],
                        backgroundColor: [COLORS.primary, '#e9ecef'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    circumference: 180,
                    rotation: -90,
                    plugins: { legend: { position: 'bottom' } },
                    cutout: '75%'
                }
            });
        }
    }

    onSectionChange(sectionId) {
        this.state.activeSection = sectionId;
    }

    async onRefresh() {
        await this.loadData();
        await this.renderCharts();
    }
}

DashboardPlanning.template = "production_dashboard_module_16.DashboardPlanning";
DashboardPlanning.components = { DashboardLayout };

registry.category("actions").add("dashboard_planning_action", DashboardPlanning);

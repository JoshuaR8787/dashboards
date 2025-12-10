/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";

const COLORS = {
    primary: '#0d6efd',
    success: '#198754',
    warning: '#ffc107',
    danger: '#dc3545',
    info: '#0dcaf0',
    secondary: '#6c757d',
};

function loadExternalLibrary(url) {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${url}"]`)) {
            return resolve();
        }
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.src = url;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Error loading script: ${url}`));
        document.head.appendChild(script);
    });
}

export class DashboardPlanning extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],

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
            try {
                await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js");
            } catch (e) {
                console.error("Failed to load Chart.js", e);
            }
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

        // Cumplimiento Chart
        if (this.chartCumplimientoRef.el) {
            new window.Chart(this.chartCumplimientoRef.el, {
                type: 'bar',
                data: {
                    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
                    datasets: [
                        {
                            label: 'A Tiempo',
                            data: [85, 90, 88, 89],
                            backgroundColor: COLORS.success,
                        },
                        {
                            label: 'Con Retraso',
                            data: [15, 10, 12, 11],
                            backgroundColor: COLORS.danger,
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { stacked: true },
                        y: { stacked: true, beginAtZero: true, max: 100 }
                    }
                }
            });
        }

        // Carga Chart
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
                        y: { beginAtZero: true, max: 100 }
                    }
                }
            });
        }

        // Capacidad Chart (Gauge-style doughnut)
        if (this.chartCapacidadRef.el) {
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
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        }
    }

    async onRefresh() {
        await this.loadData();
    }
}

DashboardPlanning.template = "production_dashboard_module_16.DashboardPlanning";
registry.category("actions").add("dashboard_planning_action", DashboardPlanning);

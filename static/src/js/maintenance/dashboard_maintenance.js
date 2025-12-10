/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, COLORS } from "../shared/dashboard_utils";

export class DashboardMaintenance extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_manten_preventivo: 0,
            kpi_manten_correctivo: 0,
            kpi_disponibilidad: 0,
            kpi_ordenes_abiertas: 0,

            // Detailed Data
            equipos_criticos: [],
        });

        // Chart refs
        this.chartMantenimientoRef = useRef("chartMantenimientoRef");
        this.chartDisponibilidadRef = useRef("chartDisponibilidadRef");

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
        this.state.kpi_manten_preventivo = 15;
        this.state.kpi_manten_correctivo = 3;
        this.state.kpi_disponibilidad = 96;
        this.state.kpi_ordenes_abiertas = 2;

        this.state.equipos_criticos = [
            { equipo: 'Impresora 1', proximo_manten: '2024-12-15', estado: 'OK', color: 'success' },
            { equipo: 'Cortadora 2', proximo_manten: '2024-12-10', estado: 'Próximo', color: 'warning' },
        ];
    }

    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;

        if (this.chartMantenimientoRef.el) {
            new window.Chart(this.chartMantenimientoRef.el, {
                type: 'bar',
                data: {
                    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                    datasets: [
                        { label: 'Preventivo', data: [12, 14, 13, 15, 14, 15], backgroundColor: COLORS.success },
                        { label: 'Correctivo', data: [4, 3, 5, 2, 3, 3], backgroundColor: COLORS.danger }
                    ]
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

        createLineChart(this.chartDisponibilidadRef, {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            datasets: [{ label: 'Disponibilidad %', data: [95, 96, 97, 96], color: COLORS.primary }],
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

DashboardMaintenance.template = "production_dashboard_module_16.DashboardMaintenance";
DashboardMaintenance.components = { DashboardLayout };

registry.category("actions").add("dashboard_maintenance_action", DashboardMaintenance);

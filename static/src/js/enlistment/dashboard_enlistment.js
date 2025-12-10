/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS } from "../shared/dashboard_utils";

export class DashboardEnlistment extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_ordenes_alistadas: 0,
            kpi_tiempo_promedio: 0,
            kpi_eficiencia: 0,
            kpi_pendientes: 0,

            // Detailed Data
            ordenes_activas: [],
        });

        // Chart refs
        this.chartTiempoRef = useRef("chartTiempoRef");
        this.chartEficienciaRef = useRef("chartEficienciaRef");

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
        this.state.kpi_ordenes_alistadas = 28;
        this.state.kpi_tiempo_promedio = 2.5;
        this.state.kpi_eficiencia = 92;
        this.state.kpi_pendientes = 5;

        this.state.ordenes_activas = [
            { op: 'OP-2501', producto: 'Producto A', estado: 'En Proceso', color: 'warning' },
            { op: 'OP-2502', producto: 'Producto B', estado: 'Listo', color: 'success' },
        ];
    }

    async renderCharts() {
        createLineChart(this.chartTiempoRef, {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            datasets: [{ label: 'Horas', data: [2.8, 2.6, 2.5, 2.3], color: COLORS.primary }],
            legend: false
        });

        if (this.chartEficienciaRef.el) {
            new window.Chart(this.chartEficienciaRef.el, {
                type: 'bar',
                data: {
                    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
                    datasets: [{ label: 'Eficiencia %', data: [88, 92, 90, 93, 91], backgroundColor: COLORS.success }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true, max: 100, grid: { borderDash: [2, 4] } }, x: { grid: { display: false } } },
                    plugins: { legend: { display: false } }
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

DashboardEnlistment.template = "production_dashboard_module_16.DashboardEnlistment";
DashboardEnlistment.components = { DashboardLayout };

registry.category("actions").add("dashboard_enlistment_action", DashboardEnlistment);

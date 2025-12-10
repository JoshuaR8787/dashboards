/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS } from "../shared/dashboard_utils";

export class DashboardDesign extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_disenos_nuevos: 0,
            kpi_aprobaciones_pendientes: 0,
            kpi_muestras_activas: 0,
            kpi_revisiones_calidad: 0,
            tiempo_aprobacion_dias: 0,

            // Detailed Data
            disenos_recientes: [],
        });

        // Chart refs
        this.chartTendenciaRef = useRef("chartTendenciaRef");
        this.chartCategoriaRef = useRef("chartCategoriaRef");
        this.chartAprobacionRef = useRef("chartAprobacionRef");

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
        this.state.kpi_disenos_nuevos = 12;
        this.state.kpi_aprobaciones_pendientes = 5;
        this.state.kpi_muestras_activas = 8;
        this.state.kpi_revisiones_calidad = 15;
        this.state.tiempo_aprobacion_dias = 3.5;

        this.state.disenos_recientes = [
            { codigo: 'D-2024-001', cliente: 'Cliente A', estado: 'Aprobado', estado_color: 'success', fecha: '2024-12-08' },
            { codigo: 'D-2024-002', cliente: 'Cliente B', estado: 'Pendiente', estado_color: 'warning', fecha: '2024-12-07' },
            { codigo: 'D-2024-003', cliente: 'Cliente C', estado: 'En Revisión', estado_color: 'info', fecha: '2024-12-06' },
            { codigo: 'D-2024-004', cliente: 'Cliente D', estado: 'Aprobado', estado_color: 'success', fecha: '2024-12-05' },
            { codigo: 'D-2024-005', cliente: 'Cliente E', estado: 'Rechazado', estado_color: 'danger', fecha: '2024-12-04' },
        ];
    }

    async renderCharts() {
        createLineChart(this.chartTendenciaRef, {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [{ label: 'Diseños', data: [8, 12, 10, 15, 13, 12], color: COLORS.primary }],
            legend: false
        });

        createDoughnutChart(this.chartCategoriaRef, {
            labels: ['Empaques', 'Etiquetas', 'Cajas', 'Otros'],
            data: [35, 30, 25, 10],
            colors: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.secondary]
        });

        if (this.chartAprobacionRef.el) {
            new window.Chart(this.chartAprobacionRef.el, {
                type: 'bar',
                data: {
                    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
                    datasets: [{
                        label: 'Días',
                        data: [4, 3, 3.5, 3],
                        backgroundColor: COLORS.info,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, grid: { borderDash: [2, 4] } }, x: { grid: { display: false } } }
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

DashboardDesign.template = "production_dashboard_module_16.DashboardDesign";
DashboardDesign.components = { DashboardLayout };

registry.category("actions").add("dashboard_design_action", DashboardDesign);

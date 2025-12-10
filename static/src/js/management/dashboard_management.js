/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, createDoughnutChart, formatCurrency, COLORS } from "../shared/dashboard_utils";

export class DashboardManagement extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview', // Default sidebar section

            // KPIs
            kpi_ordenes_aprobadas: 0,
            kpi_nuevos_disenos: 0,
            kpi_reabastecimiento: 0,
            kpi_ordenes_liberar: 0,
            kpi_violaciones_cuerda: 0,
            kpi_ordenes_expedir: 0,
            kpi_proyectos_activos: 0,
            kpi_ordenes_atrasadas: 0,

            // Detailed Data
            retrasos_liberacion: { impacto_usd: 0, dias_mto: 0, ordenes_afectadas: 0 },
            violacion_cuerda: { impacto_usd: 0, respuesta_dias: 0, count: 0 },
            ordenes_atrasadas_impacto: { usd: 0, dias: 0 },
            rendimiento_entrega: { a_tiempo: 0, cumplimiento: 0, eficiencia: 0 },
            variacion_mp: { usd: 0, unidades: 0 },
            mantenimiento: { preventivo: 0, correctivo: 0 },
            proyectos: { completado: 0, pendiente: 0 },
            valor_produccion: { dia: 0, mejor: 0, peor: 0 },
        });

        // Refs
        this.chartRetrasosLiberacionRef = useRef("chartRetrasosLiberacionRef");
        this.chartViolacionCuerdaRef = useRef("chartViolacionCuerdaRef");
        this.chartOrdenesAtrasadasRef = useRef("chartOrdenesAtrasadasRef");
        this.chartRendimientoEntregaRef = useRef("chartRendimientoEntregaRef");
        this.chartCargaPlaneadaRef = useRef("chartCargaPlaneadaRef");
        this.chartVariacionMPRef = useRef("chartVariacionMPRef");
        this.chartMantenimientoRef = useRef("chartMantenimientoRef");
        this.chartProyectosRef = useRef("chartProyectosRef");
        this.chartValorProduccionRef = useRef("chartValorProduccionRef");

        onWillStart(async () => {
            await loadChartJs();
            await this.loadData();
        });

        onMounted(async () => {
            await this.renderCharts();
        });
    }

    async loadData() {
        // Mock data - replace with ORM calls later
        this.state.kpi_ordenes_aprobadas = 53;
        this.state.kpi_nuevos_disenos = 12;
        this.state.kpi_reabastecimiento = 0;
        this.state.kpi_ordenes_liberar = 53;
        this.state.kpi_violaciones_cuerda = 47;
        this.state.kpi_ordenes_expedir = 53;
        this.state.kpi_proyectos_activos = 2;
        this.state.kpi_ordenes_atrasadas = 2;

        this.state.retrasos_liberacion = { impacto_usd: 45963.63, dias_mto: 1.42, ordenes_afectadas: 15 };
        this.state.violacion_cuerda = { impacto_usd: 43161.17, respuesta_dias: 2.09, count: 11 };
        this.state.ordenes_atrasadas_impacto = { usd: 448.44, dias: 0 };
        this.state.rendimiento_entrega = { a_tiempo: 90.48, cumplimiento: 91.44, eficiencia: 74.97 };
        this.state.variacion_mp = { usd: 1250.00, unidades: 250 };
        this.state.mantenimiento = { preventivo: 75, correctivo: 25 };
        this.state.proyectos = { completado: 85, pendiente: 15 };
        this.state.valor_produccion = { dia: 2464.12, mejor: 21648.42, peor: 1551.82 };
    }

    async renderCharts() {
        createLineChart(this.chartRetrasosLiberacionRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Retrasos', data: [10, 15, 8, 12, 15], color: COLORS.danger }],
            legend: false, hideScales: true
        });

        createLineChart(this.chartViolacionCuerdaRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Violaciones', data: [5, 8, 3, 11, 6], color: COLORS.warning }],
            legend: false, hideScales: true
        });

        createLineChart(this.chartOrdenesAtrasadasRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Atrasadas', data: [2, 1, 0, 2, 0], color: COLORS.danger }],
            legend: false, hideScales: true
        });

        createLineChart(this.chartRendimientoEntregaRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Entrega', data: [85, 88, 90, 92, 90], color: COLORS.success }],
            legend: false, hideScales: true
        });

        createLineChart(this.chartCargaPlaneadaRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Carga', data: [100, 120, 110, 130, 125], color: COLORS.info }],
            legend: false, hideScales: true
        });

        createLineChart(this.chartVariacionMPRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Variación', data: [200, 250, 150, 300, 250], color: COLORS.warning }],
            legend: false, hideScales: true
        });

        createLineChart(this.chartValorProduccionRef, {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            datasets: [{ label: 'Valor', data: [2000, 2200, 2100, 2400, 2464], color: COLORS.success }],
            legend: false, hideScales: true
        });

        createDoughnutChart(this.chartMantenimientoRef, {
            labels: ['Preventivo', 'Correctivo'],
            data: [75, 25],
            colors: [COLORS.success, COLORS.danger]
        });

        createDoughnutChart(this.chartProyectosRef, {
            labels: ['Completado', 'Pendiente'],
            data: [85, 15],
            colors: [COLORS.primary, COLORS.secondary]
        });
    }

    formatCurrency(val) { return formatCurrency(val); }

    onSectionChange(sectionId) {
        this.state.activeSection = sectionId;
        // In a real app, this might scroll to a section or toggle visibility
    }

    async onRefresh() {
        await this.loadData();
        // Re-render charts if needed, or update chart instances
        // Simplified for now:
        await this.renderCharts();
    }
}

DashboardManagement.template = "production_dashboard_module_16.DashboardManagement";
DashboardManagement.components = { DashboardLayout };

registry.category("actions").add("dashboard_management_action", DashboardManagement);

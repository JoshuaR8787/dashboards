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

export class DashboardManagement extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],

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
        // Mock data for now - in real implementation this would be an ORM call
        // const result = await this.orm.call("dashboard.management", "get_dashboard_data", [], { ... });

        // Simulating data from Figma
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
        if (typeof window.Chart === 'undefined') return;

        // Helper to create simple charts
        const createLineChart = (ref, label, data, color) => {
            if (!ref.el) return;
            new window.Chart(ref.el, {
                type: 'line',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                    datasets: [{
                        label: label,
                        data: data,
                        borderColor: color,
                        tension: 0.4,
                        fill: true,
                        backgroundColor: color + '20'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { x: { display: false }, y: { display: false } }
                }
            });
        };

        const createDoughnutChart = (ref, labels, data, colors) => {
            if (!ref.el) return;
            new window.Chart(ref.el, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: colors,
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    cutout: '70%'
                }
            });
        };

        createLineChart(this.chartRetrasosLiberacionRef, 'Retrasos', [10, 15, 8, 12, 15], COLORS.danger);
        createLineChart(this.chartViolacionCuerdaRef, 'Violaciones', [5, 8, 3, 11, 6], COLORS.warning);
        createLineChart(this.chartOrdenesAtrasadasRef, 'Atrasadas', [2, 1, 0, 2, 0], COLORS.danger);
        createLineChart(this.chartRendimientoEntregaRef, 'Entrega', [85, 88, 90, 92, 90], COLORS.success);
        createLineChart(this.chartCargaPlaneadaRef, 'Carga', [100, 120, 110, 130, 125], COLORS.info);
        createLineChart(this.chartVariacionMPRef, 'Variación', [200, 250, 150, 300, 250], COLORS.warning);
        createLineChart(this.chartValorProduccionRef, 'Valor', [2000, 2200, 2100, 2400, 2464], COLORS.success);

        createDoughnutChart(this.chartMantenimientoRef, ['Preventivo', 'Correctivo'], [75, 25], [COLORS.success, COLORS.danger]);
        createDoughnutChart(this.chartProyectosRef, ['Completado', 'Pendiente'], [85, 15], [COLORS.primary, COLORS.secondary]);
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
    }

    async onRefresh() {
        await this.loadData();
        // In reality, we would need to destroy and re-render charts or update them
    }
}

DashboardManagement.template = "production_dashboard_module_16.DashboardManagement";
registry.category("actions").add("dashboard_management_action", DashboardManagement);

/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";

// --- CONSTANTES DE DISEÑO ---
const COLORS = {
    primary: '#0d6efd',
    success: '#198754',
    warning: '#ffc107',
    danger: '#dc3545',
    info: '#0dcaf0',
    secondary: '#6c757d',
    chart: {
        rejection: '#36A2EB',
        scrap: '#FF9F40',
        efficiency: '#4BC0C0',
        resources: '#9966FF',
        trend: '#FF6384',
    }
};

// --- FUNCIÓN HELPER PARA CARGAR LIBRERÍAS EXTERNAS ---
function loadExternalLibrary(url) {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${url}"]`)) {
            return resolve(); // Ya estaba cargada
        }
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.src = url;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Error cargando script: ${url}`));
        document.head.appendChild(script);
    });
}
// ----------------------------------------------------

// Función auxiliar para formatear la fecha a YYYY-MM-DD
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
}

export class DashboardEngineering extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action"); // <-- NUEVO: Servicio de Acciones

        const dateTo = new Date();
        const dateFrom = new Date();
        dateFrom.setDate(dateTo.getDate() - 30);

        this.state = useState({
            kpi_1: '-',
            kpi_2: '-',
            kpi_3: '-',
            alerta_sla_pct: '-',
            inconsistency_matrix: { columns: [], rows: {} },
            date_from: formatDate(dateFrom),
            date_to: formatDate(dateTo),
            filter_cliente: "",
            filter_producto: "",
            filter_responsable: "",
            gauge_value: 0,
            // Nuevos Estados
            lead_time_stats: { avg_hours: 0, p90_hours: 0, count_ops: 0 },
            overdue_ops: [],
            last_receipts: [],
        });

        // Referencias para Filtros
        this.dateFromInput = useRef("dateFromInput");
        this.dateToInput = useRef("dateToInput");
        this.filterClienteInput = useRef("filterClienteInput");
        this.filterProductoInput = useRef("filterProductoInput");
        this.filterResponsableInput = useRef("filterResponsableInput");

        // Referencias para Gráficos
        this.chartRef = useRef("chartCanvas");
        this.chartBar1Ref = useRef("chartBar1");
        this.chartBar2Ref = useRef("chartBar2");
        this.chartBar3Ref = useRef("chartBar3");
        this.chartPieRef = useRef("chartPieRef");
        this.chartStockRef = useRef("chartStockRef");
        this.chartSalesValueRef = useRef("chartSalesValueRef");
        this.chartGaugeRef = useRef("chartGaugeRef");

        // Nuevas Referencias
        this.chartLeadTimeTrendRef = useRef("chartLeadTimeTrendRef");
        this.chartRejectionReasonsRef = useRef("chartRejectionReasonsRef");
        this.chartScrapProductRef = useRef("chartScrapProductRef");
        this.chartEfficiencyTrendRef = useRef("chartEfficiencyTrendRef");
        this.chartResourceHoursRef = useRef("chartResourceHoursRef");

        onWillStart(async () => {
            try {
                await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js");
            } catch (e) {
                console.error("No se pudo cargar Chart.js", e);
            }
            await this.loadAllData();
        });

        onMounted(async () => {
            await this.renderCharts();
        });
    }

    async loadAllData() {
        const filterContext = {
            date_from: this.state.date_from,
            date_to: this.state.date_to,
            cliente: this.state.filter_cliente,
            producto: this.state.filter_producto,
            responsable: this.state.filter_responsable,
        };

        await this.loadKpis(filterContext);
        await this.loadInconsistencyMatrix(filterContext);

        // Cargar nuevos datos simples
        try {
            this.state.lead_time_stats = await this.orm.call("dashboard.engineering", "get_lead_time_stats", [], filterContext);
            this.state.overdue_ops = await this.orm.call("dashboard.engineering", "get_overdue_ops", [], filterContext);
            this.state.last_receipts = await this.orm.call("dashboard.engineering", "get_last_receipts", [], filterContext);
        } catch (e) { console.error("Error cargando nuevos datos:", e); }

        try {
            const gauge_result = await this.orm.call("dashboard.engineering", "get_gauge_chart_data", [], filterContext);
            this.state.gauge_value = gauge_result.value;
        } catch (e) { console.error("Error cargando datos del Gauge:", e); }
    }

    async renderCharts() {
        const filterContext = {
            date_from: this.state.date_from,
            date_to: this.state.date_to,
            cliente: this.state.filter_cliente,
            producto: this.state.filter_producto,
            responsable: this.state.filter_responsable,
        };

        await this.loadChart('forecast', this.chartRef, 'Pronóstico de Tasa de Conversión', filterContext);
        await this.loadBarChart('impresion', this.chartBar1Ref, '% A tiempo (Impresión)', filterContext);
        await this.loadBarChart('troquelado', this.chartBar2Ref, '% A tiempo (Troquelado Plano)', filterContext);
        await this.loadBarChart('acabados', this.chartBar3Ref, '% A tiempo (Con Acabados)', filterContext);
        await this.loadPieChart(this.chartPieRef, 'Promedio Diario de Desviación CdLR', filterContext);
        await this.loadStackedBarChart(this.chartStockRef, 'Stock Promedio de Muestras', filterContext);
        await this.loadLineChart(this.chartSalesValueRef, 'Valor promedio de orden de venta', filterContext);
        await this.loadGaugeChart(this.chartGaugeRef, 'Precisión Conversión Millares', filterContext);

        // Nuevos Gráficos
        await this.loadGenericLineChart('get_lead_time_trend', this.chartLeadTimeTrendRef, 'Tendencia Lead Time (Horas)', filterContext, COLORS.chart.trend);
        await this.loadGenericBarChart('get_rejection_reasons', this.chartRejectionReasonsRef, 'Causas de Rechazo (Pareto)', filterContext, COLORS.chart.rejection);
        await this.loadGenericBarChart('get_scrap_by_product', this.chartScrapProductRef, 'Scrap por Producto', filterContext, COLORS.chart.scrap);
        await this.loadGenericLineChart('get_efficiency_trend', this.chartEfficiencyTrendRef, 'Tendencia Eficiencia (%)', filterContext, COLORS.chart.efficiency);
        await this.loadGenericBarChart('get_resource_hours', this.chartResourceHoursRef, 'Horas por Recurso', filterContext, COLORS.chart.resources);
    }

    onFilterChange(event) {
        const refName = event.target.getAttribute('t-ref');
        if (refName) {
            const stateKeyMap = {
                'dateFromInput': 'date_from',
                'dateToInput': 'date_to',
                'filterClienteInput': 'filter_cliente',
                'filterProductoInput': 'filter_producto',
                'filterResponsableInput': 'filter_responsable',
            };
            const stateKey = stateKeyMap[refName];
            if (stateKey) {
                this.state[stateKey] = event.target.value;
            }
        }
    }

    async onRefreshDashboard() {
        await this.loadAllData();
        await this.renderCharts();
    }

    // ======================================================
    // NUEVA FUNCIÓN PARA EL MENÚ LATERAL
    // ======================================================
    async onMenuClick(event) {
        // Obtenemos el ID de la acción del atributo 'data-action'
        const actionXmlId = event.currentTarget.dataset.action;

        if (!actionXmlId) {
            console.warn("No 'data-action' found for this menu link.");
            return;
        }

        // Usamos el servicio de acción para ejecutar la acción de Odoo
        this.action.doAction(actionXmlId);
    }

    // ======================================================
    // FUNCIONES DE CARGA ORM
    // ======================================================
    async loadKpis(filterContext) {
        try {
            const result = await this.orm.call("dashboard.engineering", "get_kpis_desarrollo_ingenieria", [], filterContext);
            this.state.kpi_1 = result.kpi_1;
            this.state.kpi_2 = result.kpi_2;
            this.state.kpi_3 = result.kpi_3;
            this.state.alerta_sla_pct = result.alerta_sla_pct;
        } catch (error) { console.error("Error cargando KPIs:", error); }
    }

    async loadInconsistencyMatrix(filterContext) {
        try {
            const result = await this.orm.call("dashboard.engineering", "get_inconsistency_matrix_data", [], filterContext);
            this.state.inconsistency_matrix = result;
        } catch (error) { console.error("Error cargando Matriz de Inconsistencias:", error); }
    }

    async loadChart(chartFunctionName, chartRef, title, filterContext) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", "get_forecast_desarrollo_ingenieria", [], filterContext);

            if (this[chartFunctionName + 'Instance']) {
                this[chartFunctionName + 'Instance'].destroy();
            }

            this[chartFunctionName + 'Instance'] = new window.Chart(chartRef.el, {
                type: 'line',
                data: {
                    labels: result.labels,
                    datasets: [{
                        label: title,
                        data: result.values,
                        borderColor: COLORS.primary, // Primary
                        backgroundColor: COLORS.primary + '1A', // 10% opacity
                        borderWidth: 2,
                        pointRadius: 3,
                        pointHoverRadius: 5,
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: 'index',
                        intersect: false,
                    },
                    plugins: {
                        legend: { display: false },
                        title: { display: false }, // Title handled by card header
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleFont: { size: 13 },
                            bodyFont: { size: 13 },
                            padding: 10,
                            cornerRadius: 4,
                            displayColors: false
                        }
                    },
                    scales: {
                        x: { grid: { display: false } },
                        y: { border: { dash: [4, 4] }, grid: { color: '#f0f0f0' } }
                    }
                }
            });
        } catch (error) { console.error(`Error renderizando gráfico ${title}:`, error); }
    }

    async loadBarChart(chart_type, chartRef, title, filterContext) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", "get_performance_chart_data", [chart_type], filterContext);

            if (this[chart_type + 'Instance']) {
                this[chart_type + 'Instance'].destroy();
            }

            this[chart_type + 'Instance'] = new window.Chart(chartRef.el, {
                type: 'bar',
                data: {
                    labels: result.labels,
                    datasets: [
                        {
                            label: 'A Tiempo (%)',
                            data: result.values,
                            backgroundColor: (context) => {
                                const value = context.dataset.data[context.dataIndex];
                                return value >= result.target ? COLORS.success : COLORS.danger; // Success / Danger
                            },
                            borderRadius: 4,
                        },
                        {
                            type: 'line',
                            label: `Meta (${result.target}%)`,
                            data: Array(result.labels.length).fill(result.target),
                            borderColor: COLORS.success,
                            borderWidth: 2,
                            borderDash: [5, 5],
                            pointRadius: 0,
                            fill: false,
                            yAxisID: 'y',
                        }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { grid: { display: false } },
                        y: { beginAtZero: true, max: 100, grid: { color: '#f0f0f0' } }
                    },
                    plugins: {
                        title: { display: false },
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: function (context) {
                                    return context.parsed.y + '%';
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) { console.error(`Error renderizando gráfico de barras ${title}:`, error); }
    }

    async loadPieChart(chartRef, title, filterContext) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", "get_deviation_pie_chart_data", [], filterContext);

            if (this.pieChartInstance) {
                this.pieChartInstance.destroy();
            }

            this.pieChartInstance = new window.Chart(chartRef.el, {
                type: 'doughnut',
                data: {
                    labels: result.labels,
                    datasets: [{
                        label: 'Distribución',
                        data: result.data,
                        backgroundColor: [COLORS.success, COLORS.warning, COLORS.danger, COLORS.secondary, COLORS.info], // Bootstrap colors
                        hoverOffset: 4,
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: { display: false },
                        legend: {
                            position: 'right',
                            labels: { boxWidth: 12, usePointStyle: true }
                        }
                    },
                    layout: { padding: 10 }
                }
            });
        } catch (error) { console.error(`Error renderizando gráfico Pie/Donut ${title}:`, error); }
    }

    async loadStackedBarChart(chartRef, title, filterContext) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", "get_stock_chart_data", [], filterContext);

            if (this.stackedBarInstance) {
                this.stackedBarInstance.destroy();
            }

            this.stackedBarInstance = new window.Chart(chartRef.el, {
                type: 'bar',
                data: {
                    labels: result.labels,
                    datasets: result.datasets, // Assume backend sends good colors, or we could override here
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: { display: false },
                        legend: {
                            position: 'bottom',
                            labels: { boxWidth: 12, usePointStyle: true }
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        }
                    },
                    scales: {
                        x: { stacked: true, grid: { display: false } },
                        y: { stacked: true, grid: { color: '#f0f0f0' } }
                    }
                }
            });
        } catch (error) { console.error(`Error renderizando gráfico de Barras Apiladas ${title}:`, error); }
    }

    async loadLineChart(chartRef, title, filterContext) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", "get_sales_order_value_data", [], filterContext);

            if (this.lineChartInstance) {
                this.lineChartInstance.destroy();
            }

            this.lineChartInstance = new window.Chart(chartRef.el, {
                type: 'line',
                data: {
                    labels: result.labels,
                    datasets: [{
                        label: result.label,
                        data: result.data,
                        borderColor: COLORS.success, // Success color for money
                        backgroundColor: COLORS.success + '1A',
                        tension: 0.3,
                        fill: true,
                        pointRadius: 0,
                        pointHoverRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: 'index',
                        intersect: false,
                    },
                    plugins: {
                        title: { display: false },
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            callbacks: {
                                label: function (context) {
                                    let label = context.dataset.label || '';
                                    if (label) {
                                        label += ': ';
                                    }
                                    if (context.parsed.y !== null) {
                                        label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed.y);
                                    }
                                    return label;
                                }
                            }
                        }
                    },
                    scales: {
                        x: { grid: { display: false } },
                        y: {
                            beginAtZero: false,
                            grid: { color: '#f0f0f0' },
                            ticks: {
                                callback: function (value, index, values) {
                                    return '$' + value; // Simplified for axis
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) { console.error(`Error renderizando gráfico de Línea ${title}:`, error); }
    }

    async loadGaugeChart(chartRef, title, filterContext) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", "get_gauge_chart_data", [], filterContext);

            if (this.gaugeChartInstance) {
                this.gaugeChartInstance.destroy();
            }

            const value = result.value;
            const remaining = 100 - value;

            this.gaugeChartInstance = new window.Chart(chartRef.el, {
                type: 'doughnut',
                data: {
                    labels: ['Precisión', 'Faltante'],
                    datasets: [{
                        data: [value, remaining],
                        backgroundColor: [
                            result.color, // Backend sends color, usually good to keep logic there or override
                            '#e9ecef' // Lighter gray
                        ],
                        borderWidth: 0,
                        borderRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    circumference: 180,
                    rotation: 270,
                    cutout: '80%', // Thinner
                    plugins: {
                        title: { display: false },
                        legend: { display: false },
                        tooltip: { enabled: false } // Value is shown in center
                    }
                }
            });
        } catch (error) {
            console.error(`Error renderizando gráfico Gauge ${title}:`, error);
        }
    }

    // Generic helper for new simple charts
    async loadGenericLineChart(method, chartRef, title, filterContext, color) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", method, [], filterContext);

            const chartName = method + 'Instance';
            if (this[chartName]) this[chartName].destroy();

            this[chartName] = new window.Chart(chartRef.el, {
                type: 'line',
                data: {
                    labels: result.labels,
                    datasets: [{
                        label: result.label,
                        data: result.data,
                        borderColor: color,
                        backgroundColor: color + '1A', // 10% opacity
                        borderWidth: 2,
                        pointRadius: 3,
                        pointHoverRadius: 5,
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: 'index',
                        intersect: false,
                    },
                    plugins: {
                        title: { display: false },
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            padding: 10,
                            cornerRadius: 4,
                            displayColors: false
                        }
                    },
                    scales: {
                        x: { grid: { display: false } },
                        y: { grid: { color: '#f0f0f0' } }
                    }
                }
            });
        } catch (error) { console.error(`Error renderizando ${title}:`, error); }
    }

    async loadGenericBarChart(method, chartRef, title, filterContext, color) {
        if (!chartRef || !chartRef.el || typeof window.Chart === 'undefined') return;
        try {
            const result = await this.orm.call("dashboard.engineering", method, [], filterContext);

            const chartName = method + 'Instance';
            if (this[chartName]) this[chartName].destroy();

            this[chartName] = new window.Chart(chartRef.el, {
                type: 'bar',
                data: {
                    labels: result.labels,
                    datasets: [{
                        label: result.label,
                        data: result.data,
                        backgroundColor: color,
                        borderRadius: 4,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: { display: false },
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            padding: 10,
                            cornerRadius: 4,
                            displayColors: false
                        }
                    },
                    scales: {
                        x: { grid: { display: false } },
                        y: { grid: { color: '#f0f0f0' } }
                    }
                }
            });
        } catch (error) { console.error(`Error renderizando ${title}:`, error); }
    }
}

// Registro del componente
DashboardEngineering.template = "production_dashboard_module_16.DashboardEngineering";
registry.category("actions").add("dashboard_engineering_action", DashboardEngineering);
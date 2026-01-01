/** @odoo-module */

import { loadBundle } from "@web/core/assets";

export const COLORS = {
    primary: '#2563eb', // Royal Blue
    success: '#10b981', // Emerald
    warning: '#f59e0b', // Amber
    danger: '#ef4444',  // Red
    info: '#3b82f6',    // Blue
    secondary: '#6b7280', // Gray
    dark: '#111827',    // Dark Gray
    light: '#f3f4f6',   // Light Gray
};

/**
 * Loads Chart.js library if not already loaded.
 * Ensures window.Chart is a valid constructor.
 */
export async function loadChartJs() {
    const isChartValid = () => typeof window.Chart === 'function';

    if (isChartValid()) return window.Chart;

    try {
        // Try loading Odoo's bundled Chart.js
        await loadBundle("web.chartjs_lib");
        if (isChartValid()) return window.Chart;
    } catch (e) {
        console.warn("Odoo web.chartjs_lib bundle load failed or did not provide window.Chart:", e);
    }

    // Check if Chart is namespaced (e.g. window.Chart.Chart) which happens in some bundlers
    if (!isChartValid() && typeof window.Chart === 'object' && typeof window.Chart.Chart === 'function') {
        window.Chart = window.Chart.Chart;
        return window.Chart;
    }

    // Fallback to CDN if still not available
    if (!isChartValid()) {
        console.log("Loading Chart.js from CDN...");
        await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";
            script.onload = () => {
                if (isChartValid()) resolve();
                else reject(new Error("Chart.js CDN loaded but window.Chart is still not a constructor"));
            };
            script.onerror = () => reject(new Error("Failed to load Chart.js from CDN"));
            document.head.appendChild(script);
        });
    }

    return window.Chart;
}

/**
 * Creates a standard Line Chart.
 * @param {HTMLElement} el - Canvas element
 * @param {Object} config - { labels, datasets: [{ label, data, color }] }
 */
export function createLineChart(el, config) {
    if (!el) return null;

    const datasets = config.datasets.map(ds => ({
        label: ds.label,
        data: ds.data,
        borderColor: ds.color || COLORS.primary,
        backgroundColor: (ds.color || COLORS.primary) + '20', // 12% opacity
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointHoverRadius: 5
    }));

    return new window.Chart(el, {
        type: 'line',
        data: {
            labels: config.labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: config.legend !== false },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                x: { display: !config.hideScales, grid: { display: false } },
                y: { display: !config.hideScales, beginAtZero: true, grid: { borderDash: [2, 4] } }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

/**
 * Creates a standard Doughnut Chart.
 * @param {HTMLElement} el 
 * @param {Object} config - { labels, data, colors }
 */
export function createDoughnutChart(el, config) {
    if (!el) return null;

    return new window.Chart(el, {
        type: 'doughnut',
        data: {
            labels: config.labels,
            datasets: [{
                data: config.data,
                backgroundColor: config.colors || [COLORS.primary, COLORS.secondary, COLORS.success],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20 } }
            },
            cutout: '75%'
        }
    });
}

/**
 * Creates a Pareto Chart (Bar + Line).
 * @param {HTMLElement} el 
 * @param {Object} config - { labels, data, lineData }
 */
export function createParetoChart(el, config) {
    if (!el) return null;

    return new window.Chart(el, {
        type: 'bar',
        data: {
            labels: config.labels,
            datasets: [
                {
                    label: 'Frecuencia',
                    data: config.data,
                    backgroundColor: COLORS.primary,
                    order: 2
                },
                {
                    label: 'Acumulado %',
                    data: config.lineData,
                    type: 'line',
                    borderColor: COLORS.danger,
                    borderWidth: 2,
                    fill: false,
                    yAxisID: 'y1',
                    order: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { borderDash: [2, 4] }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    min: 0,
                    max: 100,
                    grid: { display: false }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * Formats a number as currency.
 * @param {Number} value 
 * @param {String} currency 
 */
export function formatCurrency(value, currency = 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(value);
}

/**
 * Exports chart data as CSV.
 * @param {Object} chartInstance 
 * @param {String} filename 
 */
export function exportChartAsCSV(chartInstance, filename = 'chart_data.csv') {
    if (!chartInstance) return;

    const data = chartInstance.data;
    let csvContent = "data:text/csv;charset=utf-8,";

    // Headers
    csvContent += "Label," + data.datasets.map(ds => ds.label).join(",") + "\r\n";

    // Rows
    data.labels.forEach((label, index) => {
        let row = label + "," + data.datasets.map(ds => ds.data[index]).join(",");
        csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Exports chart as Image (PNG).
 * @param {Object} chartInstance 
 * @param {String} filename 
 */
export function exportChartAsImage(chartInstance, filename = 'chart_image.png') {
    if (!chartInstance) return;

    const link = document.createElement('a');
    link.download = filename;
    link.href = chartInstance.toBase64Image();
    link.click();
}

/**
 * Generates simulated AI insights.
 * @param {String} chartContext - Name or description of the chart
 */
export async function generateAIInsights(chartContext) {
    console.log(`Generating AI insights for: ${chartContext}`);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const insights = [
        `Analysis of **${chartContext}** indicates a stable trend over the last period.`,
        "• **Key Observation**: Performance is within expected parameters (±5%).",
        "• **Anomaly Detection**: No significant outliers detected in the recent data points.",
        "• **Recommendation**: Continue monitoring. Consider optimizing resource allocation if the upward trend persists.",
        "• **Forecast**: Predicted to increase by approximately 2% in the next cycle based on current velocity."
    ];

    return insights.join("\n\n");
}

/**
 * Placeholder for AI Analysis (Legacy).
 * @param {Object} chartInstance 
 * @param {Number} horizonDays 
 */
export async function runAiAnalysis(chartInstance, horizonDays = 30) {
    return generateAIInsights("Chart Data");
}

export const DETAILED_SIDEBAR_ITEMS = [
    { id: 'return_main', label: 'Retorno al Tablero Principal', icon: 'fa fa-home', action: 'production_dashboard_module_16.dashboard_management_action' },
    { id: 'overview', label: 'Resumen del Subproceso', icon: 'fa fa-bar-chart' },
    { id: 'reports', label: 'Reporterías Locales', icon: 'fa fa-file-text-o' },
    { id: 'records', label: 'Registros Operativos', icon: 'fa fa-folder-open-o' },
    { id: 'advanced_search', label: 'Consultas Avanzadas', icon: 'fa fa-search' },
    { id: 'local_db', label: 'Base de Datos Local', icon: 'fa fa-database' },
    { id: 'segmentation', label: 'Segmentación Específica', icon: 'fa fa-tags' },
    { id: 'monitoring', label: 'Control y Monitoreo Local', icon: 'fa fa-tachometer' },
    { id: 'red_line', label: 'Control de Línea Roja', icon: 'fa fa-exclamation-circle' },
    { id: 'alerts', label: 'Alertas', icon: 'fa fa-bell-o' },
    { id: 'bi', label: 'BI del Subproceso', icon: 'fa fa-line-chart' },
    { id: 'main_data', label: 'Datos Principales', icon: 'fa fa-list-alt' },
    { id: 'inventory', label: 'Inventarios Relacionados', icon: 'fa fa-cubes' },
    { id: 'stock', label: 'Stock promedio', icon: 'fa fa-archive' },
    { id: 'rotation', label: 'Rotación', icon: 'fa fa-refresh' },
    { id: 'avg_days', label: 'Días Promedio en Almacén', icon: 'fa fa-clock-o' },
    { id: 'local_orders', label: 'Órdenes de Producción Locales', icon: 'fa fa-industry' },
    { id: 'suppliers', label: 'Proveedores Asociados', icon: 'fa fa-handshake-o' },
    { id: 'projects', label: 'Proyectos Relacionados', icon: 'fa fa-trello' },
    { id: 'assets', label: 'Activos y Equipos', icon: 'fa fa-cogs' },
    { id: 'execution', label: 'Ejecución en Curso', icon: 'fa fa-play-circle-o' },
    { id: 'workflows', label: 'Flujos de Trabajo Locales', icon: 'fa fa-random' },
    { id: 'quality', label: 'Datos y Calidad', icon: 'fa fa-check-circle-o' },
    { id: 'etl', label: 'Integridad de Datos / ETL', icon: 'fa fa-flask' },
    { id: 'kpi_dict', label: 'Diccionario de KPI', icon: 'fa fa-book' },
    { id: 'changelog', label: 'Bitácora de Cambios', icon: 'fa fa-pencil-square-o' },
    { id: 'quick_access', label: 'Accesos rápidos', icon: 'fa fa-bolt' },
    { id: 'requests', label: 'Solicitudes (iDempiere)', icon: 'fa fa-hdd-o' },
    { id: 'plm', label: 'PLM / Eng Change (Odoo)', icon: 'fa fa-lightbulb-o' },
    { id: 'sgi_reports', label: 'Reportes SGI (PDF/Excel)', icon: 'fa fa-file-excel-o' },
    { id: 'ai_analysis', label: 'Análisis IA', icon: 'fa fa-magic' },
    { id: 'config', label: 'Configuración Local', icon: 'fa fa-cog' }
];

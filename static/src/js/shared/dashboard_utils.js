/** @odoo-module */

import { loadBundle } from "@web/core/assets";

export const COLORS = {
    primary: '#0d6efd',
    success: '#198754',
    warning: '#ffc107',
    danger: '#dc3545',
    info: '#0dcaf0',
    secondary: '#6c757d',
    dark: '#212529',
    light: '#f8f9fa',
};

/**
 * Loads Chart.js library if not already loaded.
 * In Odoo 16+, Chart.js is often bundled, but we ensure it's available.
 */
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
 * Formats a number as currency.
 * @param {Number} value 
 * @param {String} currency 
 */
export function formatCurrency(value, currency = 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(value);
}

/**
 * Placeholder for AI Analysis.
 * @param {Object} chartInstance 
 * @param {Number} horizonDays 
 */
export async function runAiAnalysis(chartInstance, horizonDays = 30) {
    console.log(`Running AI Analysis for ${horizonDays} days...`);
    // TODO: Call backend endpoint
    return new Promise(resolve => setTimeout(() => {
        resolve({
            forecast: [/* ... */],
            confidence_upper: [/* ... */],
            confidence_lower: [/* ... */]
        });
    }, 1000));
}

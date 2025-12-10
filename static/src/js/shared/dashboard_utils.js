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
export async function loadChartJs() {
    if (typeof window.Chart === 'undefined') {
        // Try loading from Odoo's web client assets or fallback to CDN if absolutely necessary (avoiding CDN in prod is better)
        // For this environment, we'll assume we might need to load it dynamically if not present.
        // Ideally, add 'web.chartjs_lib' to depends in manifest, but here is a safe loader:
        try {
            await loadBundle("web.chartjs_lib"); 
        } catch (e) {
            console.warn("Could not load web.chartjs_lib bundle, falling back to CDN or checking window.");
            if (typeof window.Chart === 'undefined') {
                 await new Promise((resolve, reject) => {
                    const script = document.createElement("script");
                    script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";
                    script.onload = resolve;
                    script.onerror = reject;
                    document.head.appendChild(script);
                });
            }
        }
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

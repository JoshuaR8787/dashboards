/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";

const COLORS = { primary: '#0d6efd', success: '#198754', warning: '#ffc107', danger: '#dc3545', info: '#0dcaf0' };

function loadExternalLibrary(url) {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${url}"]`)) return resolve();
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.src = url;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Error loading script: ${url}`));
        document.head.appendChild(script);
    });
}

export class DashboardContinuousImprovement extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            kpi_proyectos_activos: 0, kpi_ahorros: 0, kpi_eficiencia_mejora: 0, kpi_ideas_pendientes: 0,
        });
        this.chartProyectosRef = useRef("chartProyectosRef");
        this.chartAhorrosRef = useRef("chartAhorrosRef");
        onWillStart(async () => {
            try { await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"); } catch (e) { console.error("Failed to load Chart.js", e); }
            await this.loadData();
        });
        onMounted(async () => { await this.renderCharts(); });
    }
    async loadData() {
        this.state.kpi_proyectos_activos = 8;
        this.state.kpi_ahorros = 15000;
        this.state.kpi_eficiencia_mejora = 12;
        this.state.kpi_ideas_pendientes = 5;
    }
    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;
        if (this.chartProyectosRef.el) {
            new window.Chart(this.chartProyectosRef.el, {
                type: 'bar',
                data: { labels: ['T1', 'T2', 'T3', 'T4'], datasets: [{ label: 'Proyectos', data: [6, 8, 7, 8], backgroundColor: COLORS.primary }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
        if (this.chartAhorrosRef.el) {
            new window.Chart(this.chartAhorrosRef.el, {
                type: 'line',
                data: { labels: ['T1', 'T2', 'T3', 'T4'], datasets: [{ label: 'Ahorros $', data: [12000, 14000, 13500, 15000], borderColor: COLORS.success, tension: 0.4 }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    }
    async onRefresh() { await this.loadData(); }
}

DashboardContinuousImprovement.template = "production_dashboard_module_16.DashboardContinuousImprovement";
registry.category("actions").add("dashboard_continuous_improvement_action", DashboardContinuousImprovement);

/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";

const COLORS = { primary: '#0d6efd', success: '#198754', warning: '#ffc107', danger: '#dc3545', info: '#0dcaf0', secondary: '#6c757d' };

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

export class DashboardEnlistment extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            kpi_ordenes_alistadas: 0,
            kpi_tiempo_promedio: 0,
            kpi_eficiencia: 0,
            kpi_pendientes: 0,
            ordenes_activas: [],
        });
        this.chartTiempoRef = useRef("chartTiempoRef");
        this.chartEficienciaRef = useRef("chartEficienciaRef");
        onWillStart(async () => {
            try { await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"); } catch (e) { console.error("Failed to load Chart.js", e); }
            await this.loadData();
        });
        onMounted(async () => { await this.renderCharts(); });
    }
    async loadData() {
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
        if (typeof window.Chart === 'undefined') return;
        if (this.chartTiempoRef.el) {
            new window.Chart(this.chartTiempoRef.el, {
                type: 'line',
                data: { labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'], datasets: [{ label: 'Horas', data: [2.8, 2.6, 2.5, 2.3], borderColor: COLORS.primary, tension: 0.4 }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
        if (this.chartEficienciaRef.el) {
            new window.Chart(this.chartEficienciaRef.el, {
                type: 'bar',
                data: { labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'], datasets: [{ label: 'Eficiencia %', data: [88, 92, 90, 93, 91], backgroundColor: COLORS.success }] },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
            });
        }
    }
    async onRefresh() { await this.loadData(); }
}

DashboardEnlistment.template = "production_dashboard_module_16.DashboardEnlistment";
registry.category("actions").add("dashboard_enlistment_action", DashboardEnlistment);

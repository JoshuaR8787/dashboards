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

export class DashboardMaintenance extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            kpi_manten_preventivo: 0, kpi_manten_correctivo: 0, kpi_disponibilidad: 0, kpi_ordenes_abiertas: 0,
            equipos_criticos: [],
        });
        this.chartMantenimientoRef = useRef("chartMantenimientoRef");
        this.chartDisponibilidadRef = useRef("chartDisponibilidadRef");
        onWillStart(async () => {
            try { await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"); } catch (e) { console.error("Failed to load Chart.js", e); }
            await this.loadData();
        });
        onMounted(async () => { await this.renderCharts(); });
    }
    async loadData() {
        this.state.kpi_manten_preventivo = 15;
        this.state.kpi_manten_correctivo = 3;
        this.state.kpi_disponibilidad = 96;
        this.state.kpi_ordenes_abiertas = 2;
        this.state.equipos_criticos = [
            { equipo: 'Impresora 1', proximo_manten: '2024-12-15', estado: 'OK', color: 'success' },
            { equipo: 'Cortadora 2', proximo_manten: '2024-12-10', estado: 'Próximo', color: 'warning' },
        ];
    }
    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;
        if (this.chartMantenimientoRef.el) {
            new window.Chart(this.chartMantenimientoRef.el, {
                type: 'bar',
                data: { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'], datasets: [{ label: 'Preventivo', data: [12, 14, 13, 15, 14, 15], backgroundColor: COLORS.success }, { label: 'Correctivo', data: [4, 3, 5, 2, 3, 3], backgroundColor: COLORS.danger }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
        if (this.chartDisponibilidadRef.el) {
            new window.Chart(this.chartDisponibilidadRef.el, {
                type: 'line',
                data: { labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'], datasets: [{ label: 'Disponibilidad %', data: [95, 96, 97, 96], borderColor: COLORS.primary, tension: 0.4 }] },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
            });
        }
    }
    async onRefresh() { await this.loadData(); }
}

DashboardMaintenance.template = "production_dashboard_module_16.DashboardMaintenance";
registry.category("actions").add("dashboard_maintenance_action", DashboardMaintenance);

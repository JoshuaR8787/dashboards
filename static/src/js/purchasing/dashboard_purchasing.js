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

export class DashboardPurchasing extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            kpi_ordenes_compra: 0, kpi_por_recibir: 0, kpi_gasto_mensual: 0, kpi_proveedores_activos: 0,
        });
        this.chartComprasRef = useRef("chartComprasRef");
        this.chartProveedoresRef = useRef("chartProveedoresRef");
        onWillStart(async () => {
            try { await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"); } catch (e) { console.error("Failed to load Chart.js", e); }
            await this.loadData();
        });
        onMounted(async () => { await this.renderCharts(); });
    }
    async loadData() {
        this.state.kpi_ordenes_compra = 32;
        this.state.kpi_por_recibir = 8;
        this.state.kpi_gasto_mensual = 45000;
        this.state.kpi_proveedores_activos = 18;
    }
    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;
        if (this.chartComprasRef.el) {
            new window.Chart(this.chartComprasRef.el, {
                type: 'line',
                data: { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'], datasets: [{ label: 'Gasto $', data: [40000, 42000, 44000, 43000, 45000, 45000], borderColor: COLORS.primary, tension: 0.4, fill: true, backgroundColor: COLORS.primary + '20' }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
        if (this.chartProveedoresRef.el) {
            new window.Chart(this.chartProveedoresRef.el, {
                type: 'bar',
                data: { labels: ['Tintas', 'Papel', 'Cartón', 'Adhesivos', 'Otros'], datasets: [{ label: 'Proveedores', data: [5, 4, 3, 3, 3], backgroundColor: COLORS.success }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    }
    async onRefresh() { await this.loadData(); }
}

DashboardPurchasing.template = "production_dashboard_module_16.DashboardPurchasing";
registry.category("actions").add("dashboard_purchasing_action", DashboardPurchasing);

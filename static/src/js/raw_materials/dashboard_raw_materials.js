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

export class DashboardRawMaterials extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            kpi_inventario_total: 0,
            kpi_bajo_stock: 0,
            kpi_consumo_mensual: 0,
            kpi_pedidos_pendientes: 0,
            materiales_criticos: [],
        });
        this.chartInventarioRef = useRef("chartInventarioRef");
        this.chartConsumoRef = useRef("chartConsumoRef");
        onWillStart(async () => {
            try { await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"); } catch (e) { console.error("Failed to load Chart.js", e); }
            await this.loadData();
        });
        onMounted(async () => { await this.renderCharts(); });
    }
    async loadData() {
        this.state.kpi_inventario_total = 1250;
        this.state.kpi_bajo_stock = 8;
        this.state.kpi_consumo_mensual = 450;
        this.state.kpi_pedidos_pendientes = 3;
        this.state.materiales_criticos = [
            { material: 'Papel Kraft', stock: 120, minimo: 200, estado: 'Bajo', color: 'danger' },
            { material: 'Cartón Corrugado', stock: 180, minimo: 150, estado: 'OK', color: 'success' },
        ];
    }
    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;
        if (this.chartInventarioRef.el) {
            new window.Chart(this.chartInventarioRef.el, {
                type: 'doughnut',
                data: { labels: ['Papel', 'Cartón', 'Tintas', 'Adhesivos', 'Otros'], datasets: [{ data: [35, 28, 15, 12, 10], backgroundColor: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.info, COLORS.secondary] }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
        if (this.chartConsumoRef.el) {
            new window.Chart(this.chartConsumoRef.el, {
                type: 'line',
                data: { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'], datasets: [{ label: 'Unidades', data: [420, 450, 480, 440, 460, 450], borderColor: COLORS.primary, tension: 0.4, fill: true, backgroundColor: COLORS.primary + '20' }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    }
    async onRefresh() { await this.loadData(); }
}

DashboardRawMaterials.template = "production_dashboard_module_16.DashboardRawMaterials";
registry.category("actions").add("dashboard_raw_materials_action", DashboardRawMaterials);

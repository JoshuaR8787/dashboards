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

export class DashboardProduct extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            kpi_productos_activos: 0, kpi_lanzamientos: 0, kpi_en_desarrollo: 0, kpi_aprobados: 0,
        });
        this.chartProductosRef = useRef("chartProductosRef");
        this.chartDesarrolloRef = useRef("chartDesarrolloRef");
        onWillStart(async () => {
            try { await loadExternalLibrary("https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"); } catch (e) { console.error("Failed to load Chart.js", e); }
            await this.loadData();
        });
        onMounted(async () => { await this.renderCharts(); });
    }
    async loadData() {
        this.state.kpi_productos_activos = 125;
        this.state.kpi_lanzamientos = 8;
        this.state.kpi_en_desarrollo = 12;
        this.state.kpi_aprobados = 6;
    }
    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;
        if (this.chartProductosRef.el) {
            new window.Chart(this.chartProductosRef.el, {
                type: 'doughnut',
                data: { labels: ['Cajas', 'Etiquetas', 'Empaques', 'Otros'], datasets: [{ data: [40, 30, 20, 10], backgroundColor: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.info] }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
        if (this.chartDesarrolloRef.el) {
            new window.Chart(this.chartDesarrolloRef.el, {
                type: 'bar',
                data: { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'], datasets: [{ label: 'Productos', data: [6, 8, 7, 10, 9, 8], backgroundColor: COLORS.primary }] },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    }
    async onRefresh() { await this.loadData(); }
}

DashboardProduct.template = "production_dashboard_module_16.DashboardProduct";
registry.category("actions").add("dashboard_product_action", DashboardProduct);

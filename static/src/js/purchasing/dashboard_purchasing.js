/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, COLORS } from "../shared/dashboard_utils";

export class DashboardPurchasing extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_ordenes_compra: 0,
            kpi_por_recibir: 0,
            kpi_gasto_mensual: 0,
            kpi_proveedores_activos: 0,
        });

        // Chart refs
        this.chartComprasRef = useRef("chartComprasRef");
        this.chartProveedoresRef = useRef("chartProveedoresRef");

        onWillStart(async () => {
            await loadChartJs();
            await this.loadData();
        });

        onMounted(async () => {
            await this.renderCharts();
        });
    }

    async loadData() {
        // Mock data - replace with actual ORM calls
        this.state.kpi_ordenes_compra = 32;
        this.state.kpi_por_recibir = 8;
        this.state.kpi_gasto_mensual = 45000;
        this.state.kpi_proveedores_activos = 18;
    }

    async renderCharts() {
        if (typeof window.Chart === 'undefined') return;

        createLineChart(this.chartComprasRef, {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [{ label: 'Gasto $', data: [40000, 42000, 44000, 43000, 45000, 45000], color: COLORS.primary, fill: true }],
            legend: false
        });

        if (this.chartProveedoresRef.el) {
            new window.Chart(this.chartProveedoresRef.el, {
                type: 'bar',
                data: {
                    labels: ['Tintas', 'Papel', 'Cartón', 'Adhesivos', 'Otros'],
                    datasets: [{ label: 'Proveedores', data: [5, 4, 3, 3, 3], backgroundColor: COLORS.success }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, grid: { borderDash: [2, 4] } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    onSectionChange(sectionId) {
        this.state.activeSection = sectionId;
    }

    async onRefresh() {
        await this.loadData();
        await this.renderCharts();
    }
}

DashboardPurchasing.template = "production_dashboard_module_16.DashboardPurchasing";
DashboardPurchasing.components = { DashboardLayout };

registry.category("actions").add("dashboard_purchasing_action", DashboardPurchasing);

/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createDoughnutChart, createLineChart, COLORS } from "../shared/dashboard_utils";

export class DashboardProduct extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_productos_activos: 0,
            kpi_lanzamientos: 0,
            kpi_en_desarrollo: 0,
            kpi_aprobados: 0,
        });

        // Chart refs
        this.chartProductosRef = useRef("chartProductosRef");
        this.chartDesarrolloRef = useRef("chartDesarrolloRef");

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
        this.state.kpi_productos_activos = 125;
        this.state.kpi_lanzamientos = 8;
        this.state.kpi_en_desarrollo = 12;
        this.state.kpi_aprobados = 6;
    }

    async renderCharts() {
        createDoughnutChart(this.chartProductosRef, {
            labels: ['Cajas', 'Etiquetas', 'Empaques', 'Otros'],
            data: [40, 30, 20, 10],
            colors: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.info]
        });

        if (this.chartDesarrolloRef.el) {
            new window.Chart(this.chartDesarrolloRef.el, {
                type: 'bar',
                data: {
                    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                    datasets: [{ label: 'Productos', data: [6, 8, 7, 10, 9, 8], backgroundColor: COLORS.primary }]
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

DashboardProduct.template = "production_dashboard_module_16.DashboardProduct";
DashboardProduct.components = { DashboardLayout };

registry.category("actions").add("dashboard_product_action", DashboardProduct);

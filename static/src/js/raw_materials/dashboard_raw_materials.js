/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, useState, useRef } from "@odoo/owl";
import { DashboardLayout } from "../shared/dashboard_layout";
import { loadChartJs, createLineChart, createDoughnutChart, COLORS } from "../shared/dashboard_utils";

export class DashboardRawMaterials extends Component {
    setup() {
        this.orm = useService("orm");
        this.action = useService("action");

        this.state = useState({
            date_from: new Date().toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            activeSection: 'overview',

            // KPIs
            kpi_inventario_total: 0,
            kpi_bajo_stock: 0,
            kpi_consumo_mensual: 0,
            kpi_pedidos_pendientes: 0,

            // Detailed Data
            materiales_criticos: [],
        });

        // Chart refs
        this.chartInventarioRef = useRef("chartInventarioRef");
        this.chartConsumoRef = useRef("chartConsumoRef");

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
        createDoughnutChart(this.chartInventarioRef, {
            labels: ['Papel', 'Cartón', 'Tintas', 'Adhesivos', 'Otros'],
            data: [35, 28, 15, 12, 10],
            colors: [COLORS.primary, COLORS.success, COLORS.warning, COLORS.info, COLORS.secondary]
        });

        createLineChart(this.chartConsumoRef, {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [{ label: 'Unidades', data: [420, 450, 480, 440, 460, 450], color: COLORS.primary }],
            legend: false
        });
    }

    onSectionChange(sectionId) {
        this.state.activeSection = sectionId;
    }

    async onRefresh() {
        await this.loadData();
        await this.renderCharts();
    }
}

DashboardRawMaterials.template = "production_dashboard_module_16.DashboardRawMaterials";
DashboardRawMaterials.components = { DashboardLayout };

registry.category("actions").add("dashboard_raw_materials_action", DashboardRawMaterials);

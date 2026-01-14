/** @odoo-module **/

import { DashboardBase } from "../shared/dashboard_base";
import { registry } from "@web/core/registry";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";
import { RAW_MATERIALS_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardLayout } from "../shared/dashboard_layout";
import { AIModal } from "../shared/modals/ai_modal";
import { DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";

export class DashboardRawMaterials extends DashboardBase {
    static template = "production_dashboard_module_16.DashboardRawMaterials";
    static components = { ...DashboardBase.components, KpiCard, ChartContainer, DashboardLayout, AIModal };

    setup() {
        super.setup();
        this.state.activeArea = 'raw_materials';
        this.filterConfig = RAW_MATERIALS_FILTERS;
        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;
    }

    async loadDashboardData() {
        try {
            this.state.loading = true;
            const data = await this.dataService.fetchData('/simulation/api/iv_rmt_kpis');

            if (data) {
                Object.assign(this.state, {
                    kpi_inventario_total: data.total_inventory || 0,
                    kpi_bajo_stock: data.low_stock_count || 0,
                    kpi_consumo_mensual: data.monthly_consumption || 0,
                    kpi_pedidos_pendientes: data.pending_orders || 0,
                });
            }

            const inventoryDist = await this.dataService.fetchData('/simulation/api/iv_rmt_inventory_dist');
            const consumptionTrend = await this.dataService.fetchData('/simulation/api/iv_rmt_consumption_trend');

            this.updateCharts({ inventoryDist, consumptionTrend });
            this.state.loading = false;
        } catch (error) {
            this.handleError(error);
        }
    }

    updateCharts(chartData) {
        if (chartData.inventoryDist) {
            this.renderChart('inventory_dist', {
                type: 'doughnut',
                labels: chartData.inventoryDist.labels || [],
                data: chartData.inventoryDist.values || [],
                colors: ['#A11227', '#E4E0E0', '#1D1919', '#655B5D', '#8B0000']
            });
        }

        if (chartData.consumptionTrend) {
            this.renderChart('monthly_consumption_chart', {
                type: 'line',
                labels: chartData.consumptionTrend.labels || [],
                datasets: [{
                    label: 'Consumo',
                    data: chartData.consumptionTrend.values || [],
                    color: '#ffc107'
                }]
            });
        }
    }

    onKPIAction(kpiId, action) {
        console.log(`Action ${action} triggered for KPI ${kpiId}`);
    }
}

registry.category("actions").add("dashboard_raw_materials_action", DashboardRawMaterials);

/** @odoo-module **/

import { DashboardBase } from "../shared/dashboard_base";
import { registry } from "@web/core/registry";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";
import { PURCHASING_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardLayout } from "../shared/dashboard_layout";
import { AIModal } from "../shared/modals/ai_modal";
import { DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";

export class DashboardPurchasing extends DashboardBase {
    static template = "production_dashboard_module_16.DashboardPurchasing";
    static components = { ...DashboardBase.components, KpiCard, ChartContainer, DashboardLayout, AIModal };

    setup() {
        super.setup();
        this.state.activeArea = 'purchasing';
        this.filterConfig = PURCHASING_FILTERS;
        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;
    }

    async loadDashboardData() {
        try {
            this.state.loading = true;
            const data = await this.dataService.fetchData('/simulation/api/iv_pur_kpis');

            if (data) {
                Object.assign(this.state, {
                    kpi_ordenes_compra: data.purchase_orders || 0,
                    kpi_por_recibir: data.to_receive || 0,
                    kpi_gasto_mensual: data.monthly_spend || 0,
                    kpi_proveedores_activos: data.active_suppliers || 0,
                });
            }

            const spendTrend = await this.dataService.fetchData('/simulation/api/iv_pur_spend_trend');
            const supplierDist = await this.dataService.fetchData('/simulation/api/iv_pur_supplier_dist');

            this.updateCharts({ spendTrend, supplierDist });
            this.state.loading = false;
        } catch (error) {
            this.handleError(error);
        }
    }

    updateCharts(chartData) {
        if (chartData.spendTrend) {
            this.renderChart('monthly_spending', {
                type: 'bar',
                labels: chartData.spendTrend.labels || [],
                datasets: [{
                    label: 'Gasto $',
                    data: chartData.spendTrend.values || [],
                    color: '#A11227'
                }]
            });
        }

        if (chartData.supplierDist) {
            this.renderChart('vendor_category_dist', {
                type: 'doughnut',
                labels: chartData.supplierDist.labels || [],
                data: chartData.supplierDist.values || [],
                colors: ['#A11227', '#E4E0E0', '#1D1919', '#655B5D']
            });
        }
    }

    onKPIAction(kpiId, action) {
        console.log(`Action ${action} triggered for KPI ${kpiId}`);
    }
}

registry.category("actions").add("dashboard_purchasing_action", DashboardPurchasing);

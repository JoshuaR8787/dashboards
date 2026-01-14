/** @odoo-module **/

import { DashboardBase } from "../shared/dashboard_base";
import { registry } from "@web/core/registry";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";
import { PRODUCT_DEV_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardLayout } from "../shared/dashboard_layout";
import { AIModal } from "../shared/modals/ai_modal";
import { DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";

export class DashboardProduct extends DashboardBase {
    static template = "production_dashboard_module_16.DashboardProduct";
    static components = { ...DashboardBase.components, KpiCard, ChartContainer, DashboardLayout, AIModal };

    setup() {
        super.setup();
        this.state.activeArea = 'product';
        this.filterConfig = PRODUCT_DEV_FILTERS;
        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;
    }

    async loadDashboardData() {
        try {
            this.state.loading = true;
            const data = await this.dataService.fetchData('/simulation/api/iv_pd_kpis');

            if (data) {
                Object.assign(this.state, {
                    kpi_productos_activos: data.active_products || 0,
                    kpi_lanzamientos: data.launches || 0,
                    kpi_en_desarrollo: data.in_development || 0,
                    kpi_aprobados: data.approved || 0,
                });
            }

            const categories = await this.dataService.fetchData('/simulation/api/iv_pd_category_dist');
            const launches = await this.dataService.fetchData('/simulation/api/iv_pd_launches_trend');

            this.updateCharts({ categories, launches });
            this.state.loading = false;
        } catch (error) {
            this.handleError(error);
        }
    }

    updateCharts(chartData) {
        if (chartData.categories) {
            this.renderChart('category_dist', {
                type: 'doughnut',
                labels: chartData.categories.labels || [],
                data: chartData.categories.values || [],
                colors: ['#A11227', '#E4E0E0', '#1D1919', '#655B5D']
            });
        }

        if (chartData.launches) {
            this.renderChart('monthly_launches', {
                type: 'bar',
                labels: chartData.launches.labels || [],
                datasets: [{
                    label: 'Lanzamientos',
                    data: chartData.launches.values || [],
                    color: '#A11227'
                }]
            });
        }
    }

    onKPIAction(kpiId, action) {
        console.log(`Action ${action} triggered for KPI ${kpiId}`);
    }
}

registry.category("actions").add("dashboard_product_action", DashboardProduct);

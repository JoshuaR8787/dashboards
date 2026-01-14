/** @odoo-module **/

import { DashboardBase } from "../shared/dashboard_base";
import { registry } from "@web/core/registry";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";
import { DESIGN_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardLayout } from "../shared/dashboard_layout";
import { AIModal } from "../shared/modals/ai_modal";
import { DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";

export class DashboardDesign extends DashboardBase {
    static template = "production_dashboard_module_16.DashboardDesign";
    static components = { ...DashboardBase.components, KpiCard, ChartContainer, DashboardLayout, AIModal };

    setup() {
        super.setup();
        this.state.activeArea = 'design';
        this.filterConfig = DESIGN_FILTERS;
        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;
    }

    async loadDashboardData() {
        try {
            this.state.loading = true;
            const data = await this.dataService.fetchData('/simulation/api/iv_design_kpis');

            if (data) {
                Object.assign(this.state, {
                    kpi_disenos_nuevos: data.new_designs || 0,
                    kpi_aprobaciones_pendientes: data.pending_approvals || 0,
                    kpi_muestras_activas: data.active_samples || 0,
                    kpi_revisiones_calidad: data.quality_reviews || 0,
                });
            }

            const trend = await this.dataService.fetchData('/simulation/api/iv_design_trend');
            const categories = await this.dataService.fetchData('/simulation/api/iv_design_categories');

            this.updateCharts({ trend, categories });
            this.state.loading = false;
        } catch (error) {
            this.handleError(error);
        }
    }

    updateCharts(chartData) {
        if (chartData.trend) {
            this.renderChart('design_trend', {
                type: 'line',
                labels: chartData.trend.labels || [],
                datasets: [{
                    label: 'Diseños',
                    data: chartData.trend.values || [],
                    color: '#A11227'
                }]
            });
        }

        if (chartData.categories) {
            this.renderChart('design_category_dist', {
                type: 'doughnut',
                labels: chartData.categories.labels || [],
                data: chartData.categories.values || [],
                colors: ['#A11227', '#E4E0E0', '#1D1919', '#655B5D']
            });
        }
    }

    onKPIAction(kpiId, action) {
        console.log(`Action ${action} triggered for KPI ${kpiId}`);
    }
}

registry.category("actions").add("dashboard_design_action", DashboardDesign);

/** @odoo-module **/

import { DashboardBase } from "../shared/dashboard_base";
import { registry } from "@web/core/registry";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";
import { DashboardLayout } from "../shared/dashboard_layout";
import { AIModal } from "../shared/modals/ai_modal";
import { DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";

export class DashboardProduction extends DashboardBase {
    static template = "production_dashboard_module_16.DashboardProduction";
    static components = { ...DashboardBase.components, KpiCard, ChartContainer, DashboardLayout, AIModal };

    setup() {
        super.setup();
        this.state.activeArea = 'production';
        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;
    }

    async loadDashboardData() {
        try {
            this.state.loading = true;
            // Using a generic endpoint for production KPIs
            const data = await this.dataService.fetchData('/simulation/api/iv_prod_kpis');

            if (data) {
                Object.assign(this.state, {
                    kpi_oee: data.oee || 0,
                    kpi_unidades: data.units || 0,
                    kpi_scrap: data.scrap || 0,
                    kpi_paradas: data.stops || 0,
                    chartsData: data.charts || {}
                });
            }
            this.state.loading = false;
        } catch (error) {
            this.handleError(error);
        }
    }

    getOEEChartConfig() {
        if (!this.state.chartsData) return null;
        return {
            type: 'bar',
            labels: this.state.chartsData.oee_labels || [],
            datasets: [{
                label: 'OEE %',
                data: this.state.chartsData.oee_values || [],
                backgroundColor: '#A11227'
            }]
        };
    }

    getScrapChartConfig() {
        if (!this.state.chartsData) return null;
        return {
            type: 'doughnut',
            labels: this.state.chartsData.scrap_labels || [],
            datasets: [{
                data: this.state.chartsData.scrap_values || [],
                backgroundColor: ['#A11227', '#E4E0E0', '#1D1919', '#655B5D']
            }]
        };
    }

    onKPIAction(kpiId, action) {
        console.log(`Action ${action} triggered for KPI ${kpiId}`);
        // Implement specific actions for Production KPIs
    }
}

registry.category("actions").add("dashboard_production_action", DashboardProduction);

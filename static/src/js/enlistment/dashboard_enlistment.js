/** @odoo-module **/

import { DashboardBase } from "../shared/dashboard_base";
import { registry } from "@web/core/registry";
import { KpiCard } from "../shared/components/kpi_card";
import { ChartContainer } from "../shared/components/chart_container";
import { ENLISTMENT_FILTERS } from "../shared/dashboard_filter_configs";
import { DashboardLayout } from "../shared/dashboard_layout";
import { AIModal } from "../shared/modals/ai_modal";
import { DETAILED_SIDEBAR_ITEMS } from "../shared/dashboard_utils";

export class DashboardEnlistment extends DashboardBase {
    static template = "production_dashboard_module_16.DashboardEnlistment";
    static components = { ...DashboardBase.components, KpiCard, ChartContainer, DashboardLayout, AIModal };

    setup() {
        super.setup();
        this.state.activeArea = 'enlistment';
        this.filterConfig = ENLISTMENT_FILTERS;
        this.sidebarItems = DETAILED_SIDEBAR_ITEMS;
    }

    async loadDashboardData() {
        try {
            this.state.loading = true;
            const data = await this.dataService.fetchData('/simulation/api/iv_enl_kpis');

            if (data) {
                Object.assign(this.state, {
                    kpi_ordenes_alistadas: data.enlisted_orders || 0,
                    kpi_tiempo_promedio: data.avg_time_hours || 0,
                    kpi_eficiencia: data.efficiency_pct || 0,
                    kpi_pendientes: data.pending_orders || 0,
                });
            }

            const timeTrend = await this.dataService.fetchData('/simulation/api/iv_enl_time_trend');
            const efficiency = await this.dataService.fetchData('/simulation/api/iv_enl_daily_efficiency');

            this.updateCharts({ timeTrend, efficiency });
            this.state.loading = false;
        } catch (error) {
            this.handleError(error);
        }
    }

    updateCharts(chartData) {
        if (chartData.timeTrend) {
            this.renderChart('enlistment_time', {
                type: 'line',
                labels: chartData.timeTrend.labels || [],
                datasets: [{
                    label: 'Horas',
                    data: chartData.timeTrend.values || [],
                    color: '#A11227'
                }]
            });
        }

        if (chartData.efficiency) {
            this.renderChart('daily_efficiency', {
                type: 'bar',
                labels: chartData.efficiency.labels || [],
                datasets: [{
                    label: 'Eficiencia %',
                    data: chartData.efficiency.values || [],
                    color: '#28a745'
                }]
            });
        }
    }

    onKPIAction(kpiId, action) {
        console.log(`Action ${action} triggered for KPI ${kpiId}`);
    }
}

registry.category("actions").add("dashboard_enlistment_action", DashboardEnlistment);

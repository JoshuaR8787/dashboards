/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createLineChart, createDoughnutChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardEnlistment extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_tiempo_alistamiento: { value: '0 min', trend: 'neutral', percentage: 0 },
            kpi_eficiencia_alistamiento: { value: 0, trend: 'neutral', percentage: 0 },
            kpi_ordenes_listas: { value: 0, trend: 'neutral', percentage: 0 },
        });

        this.prepTimeChartRef = useRef("prepTimeChart");
        this.materialsChartRef = useRef("materialsChart");
        this.charts = {};

        onWillStart(async () => {
            await loadChartJs();
        });

        onMounted(() => {
            this.startRealTimeUpdates();
        });

        onWillUnmount(() => {
            this.dashboardData.stopAllPolling();
        });
    }

    async startRealTimeUpdates() {
        // Poll KPIs
        this.dashboardData.startPolling(
            "/simulation/api/en/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_tiempo_alistamiento = data.kpi_tiempo_alistamiento;
                    this.state.kpi_eficiencia_alistamiento = data.kpi_eficiencia_alistamiento;
                    this.state.kpi_ordenes_listas = data.kpi_ordenes_listas;
                }
            },
            5000
        );

        // Poll Prep Time Chart
        this.dashboardData.startPolling(
            "/simulation/api/en/prep_time",
            (data) => this.updatePrepTimeChart(data),
            10000
        );

        // Poll Materials Chart
        this.dashboardData.startPolling(
            "/simulation/api/en/materials",
            (data) => this.updateMaterialsChart(data),
            10000
        );
    }

    updatePrepTimeChart(data) {
        if (!data || !this.prepTimeChartRef.el) return;

        if (this.charts.prepTime) {
            this.charts.prepTime.data.labels = data.labels;
            this.charts.prepTime.data.datasets = data.datasets.map(ds => ({
                label: ds.label,
                data: ds.data,
                borderColor: ds.color,
                backgroundColor: ds.color + '20',
                tension: 0.4,
                fill: true
            }));
            this.charts.prepTime.update();
        } else {
            this.charts.prepTime = createLineChart(this.prepTimeChartRef.el, {
                labels: data.labels,
                datasets: data.datasets
            });
        }
    }

    updateMaterialsChart(data) {
        if (!data || !this.materialsChartRef.el) return;

        if (this.charts.materials) {
            this.charts.materials.data.labels = data.labels;
            this.charts.materials.data.datasets[0].data = data.data;
            this.charts.materials.data.datasets[0].backgroundColor = data.colors;
            this.charts.materials.update();
        } else {
            this.charts.materials = createDoughnutChart(this.materialsChartRef.el, {
                labels: data.labels,
                data: data.data,
                colors: data.colors
            });
        }
    }

    onNavigate(view) {
        console.log("Navigating to:", view);
    }
}

DashboardEnlistment.template = "production_dashboard_module_16.DashboardEnlistment";
registry.category("actions").add("dashboard_enlistment_action", DashboardEnlistment);

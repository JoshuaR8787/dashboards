/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs, createLineChart, createDoughnutChart } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardProduct extends Component {
    setup() {
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            currentDate: new Date().toLocaleDateString(),
            kpi_calidad_producto: { value: 0, trend: 'neutral', percentage: 0, unit: '%' },
            kpi_tasa_defectos: { value: 0, trend: 'neutral', percentage: 0, unit: '%' },
            kpi_produccion_diaria: { value: 0, trend: 'neutral', percentage: 0, unit: 'unidades' },
        });

        this.qualityChartRef = useRef("qualityChart");
        this.defectsChartRef = useRef("defectsChart");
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
            "/simulation/api/pr/kpis",
            (data) => {
                if (data) {
                    this.state.kpi_calidad_producto = data.kpi_calidad_producto;
                    this.state.kpi_tasa_defectos = data.kpi_tasa_defectos;
                    this.state.kpi_produccion_diaria = data.kpi_produccion_diaria;
                }
            },
            5000
        );

        // Poll Quality Chart
        this.dashboardData.startPolling(
            "/simulation/api/pr/quality",
            (data) => this.updateQualityChart(data),
            10000
        );

        // Poll Defects Chart
        this.dashboardData.startPolling(
            "/simulation/api/pr/defects",
            (data) => this.updateDefectsChart(data),
            10000
        );
    }

    updateQualityChart(data) {
        if (!data || !this.qualityChartRef.el) return;

        if (this.charts.quality) {
            this.charts.quality.data.labels = data.labels;
            this.charts.quality.data.datasets = data.datasets.map(ds => ({
                label: ds.label,
                data: ds.data,
                borderColor: ds.color,
                backgroundColor: ds.color + '20',
                tension: 0.4,
                fill: true
            }));
            this.charts.quality.update();
        } else {
            this.charts.quality = createLineChart(this.qualityChartRef.el, {
                labels: data.labels,
                datasets: data.datasets
            });
        }
    }

    updateDefectsChart(data) {
        if (!data || !this.defectsChartRef.el) return;

        if (this.charts.defects) {
            this.charts.defects.data.labels = data.labels;
            this.charts.defects.data.datasets[0].data = data.data;
            this.charts.defects.data.datasets[0].backgroundColor = data.colors;
            this.charts.defects.update();
        } else {
            this.charts.defects = createDoughnutChart(this.defectsChartRef.el, {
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

DashboardProduct.template = "production_dashboard_module_16.DashboardProduct";
registry.category("actions").add("dashboard_product_action", DashboardProduct);

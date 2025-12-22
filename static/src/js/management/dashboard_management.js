/** @odoo-module */

import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Component, onWillStart, onMounted, onWillUnmount, useState, useRef } from "@odoo/owl";
import { loadChartJs } from "@production_dashboard_module_16/js/shared/dashboard_utils";

export class DashboardManagement extends Component {
    static template = "production_dashboard_module_16.DashboardManagement";

    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.dashboardData = useService("dashboard_data");

        this.state = useState({
            // KPIs
            kpi_orders_approved: 0,
            kpi_new_designs: 0,
            kpi_replenishment: 0,
            kpi_orders_to_release: 0,
            kpi_violations: 0,
            kpi_orders_to_expedite: 0,
            kpi_active_projects: 0,
            kpi_late_orders: 0,

            // Financial Impact
            fi_release_delay_cost: "$0.00",
            fi_release_delay_days: "0 días",
            fi_rope_violation_cost: "$0.00",
            fi_rope_violation_days: "0 días",
        });

        this.chartDeliveryRef = useRef("chartDeliveryRef");
        this.charts = {};

        onWillStart(async () => {
            await loadChartJs();
        });

        onMounted(async () => {
            await this.initCharts();
            this.startRealTimeUpdates();
        });

        onWillUnmount(() => {
            this.dashboardData.stopAllPolling();
        });
    }

    startRealTimeUpdates() {
        // Poll KPIs
        this.dashboardData.startPolling('/simulation/api/mg/kpis', 5000, (data) => {
            this.state.kpi_orders_approved = data.orders_approved.value;
            this.state.kpi_new_designs = data.new_designs.value;
            this.state.kpi_replenishment = data.replenishment.value;
            this.state.kpi_orders_to_release = data.orders_to_release.value;
            this.state.kpi_violations = data.violations.value;
            this.state.kpi_orders_to_expedite = data.orders_to_expedite.value;
            this.state.kpi_active_projects = data.active_projects.value;
            this.state.kpi_late_orders = data.late_orders.value;
        });

        // Poll Financial Impact
        this.dashboardData.startPolling('/simulation/api/mg/financial', 10000, (data) => {
            this.state.fi_release_delay_cost = data.release_delay_cost;
            this.state.fi_release_delay_days = data.release_delay_days;
            this.state.fi_rope_violation_cost = data.rope_violation_cost;
            this.state.fi_rope_violation_days = data.rope_violation_days;
        });

        // Poll Chart Data
        this.dashboardData.startPolling('/simulation/api/mg/performance', 5000, (data) => {
            this.updateDeliveryChart(data);
        });
    }

    async initCharts() {
        if (typeof window.Chart === 'undefined') return;

        if (this.chartDeliveryRef.el) {
            this.charts.delivery = new window.Chart(this.chartDeliveryRef.el, {
                type: 'line',
                data: {
                    labels: ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'],
                    datasets: [
                        {
                            label: 'A Tiempo',
                            data: [85, 88, 87, 89, 90, 92, 91],
                            borderColor: '#198754',
                            tension: 0.4
                        },
                        {
                            label: 'Cumplimiento',
                            data: [80, 82, 81, 85, 86, 88, 87],
                            borderColor: '#0d6efd',
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                    scales: {
                        y: { beginAtZero: true, min: 60 }
                    }
                }
            });
        }
    }

    updateDeliveryChart(data) {
        if (this.charts.delivery) {
            // Simulate shifting data for effect
            const ds1 = this.charts.delivery.data.datasets[0].data;
            const ds2 = this.charts.delivery.data.datasets[1].data;

            ds1.shift(); ds1.push(data.on_time);
            ds2.shift(); ds2.push(data.fulfillment);

            this.charts.delivery.update();
        }
    }
}


registry.category("actions").add("dashboard_management_action", DashboardManagement);

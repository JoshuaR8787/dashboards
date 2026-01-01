/** @odoo-module */

import { Component, onMounted, useRef, onWillUnmount } from "@odoo/owl";
import { loadChartJs, COLORS } from "../dashboard_utils";

export class KPIHistoryModal extends Component {
    setup() {
        this.chartRef = useRef("chartCanvas");
        this.chartInstance = null;

        onMounted(async () => {
            await loadChartJs();
            this.renderChart();
        });

        onWillUnmount(() => {
            if (this.chartInstance) {
                this.chartInstance.destroy();
            }
        });
    }

    renderChart() {
        if (!this.chartRef.el || !window.Chart) return;

        const ctx = this.chartRef.el.getContext('2d');
        const data = this.props.data || [];
        const labels = this.props.labels || [];

        this.chartInstance = new window.Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: this.props.title || 'Valor',
                    data: data,
                    borderColor: COLORS.primary,
                    backgroundColor: COLORS.primary + '20', // Transparent fill
                    borderWidth: 2,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: COLORS.primary,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        titleColor: '#1f2937',
                        bodyColor: '#4b5563',
                        borderColor: '#e5e7eb',
                        borderWidth: 1,
                        padding: 10,
                        displayColors: false
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#6b7280' }
                    },
                    y: {
                        beginAtZero: true,
                        grid: { borderDash: [2, 4], color: '#f3f4f6' },
                        ticks: { color: '#6b7280' }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }
}

KPIHistoryModal.template = "production_dashboard_module_16.KPIHistoryModal";
KPIHistoryModal.props = {
    title: { type: String, optional: true },
    data: { type: Array },
    labels: { type: Array },
    onClose: { type: Function }
};

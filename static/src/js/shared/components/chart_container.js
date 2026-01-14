/** @odoo-module **/

import { Component, useState, onMounted, onPatched, onWillUnmount, useRef } from "@odoo/owl";
import { ChartActions } from "../chart_actions";

export class ChartContainer extends Component {
    setup() {
        this.chartRef = useRef("chart");
        this.state = useState({
            isFullScreen: false,
        });

        onMounted(() => {
            this.prepareChart();
        });

        onPatched(() => {
            this.prepareChart();
        });
    }

    prepareChart() {
        const canvas = document.getElementById(this.props.id + 'Canvas');
        if (canvas && this.props.onRender) {
            this.props.onRender(canvas);
        }
    }

    toggleFullScreen() {
        this.state.isFullScreen = !this.state.isFullScreen;
        // Logic to handle full screen layout changes
    }

    onExportCSV() {
        if (this.props.onExportCSV) {
            this.props.onExportCSV(this.props.id);
        }
    }

    onExportImage() {
        if (this.props.onExportImage) {
            this.props.onExportImage(this.props.id);
        }
    }
}

ChartContainer.components = { ChartActions };
ChartContainer.template = "production_dashboard_module_16.ChartContainer";
ChartContainer.props = {
    id: { type: String },
    title: { type: String },
    type: { type: String }, // "line", "bar", "pie", etc.
    data: { type: Object, optional: true },
    options: { type: Object, optional: true },
    height: { type: String, optional: true },
    width: { type: String, optional: true },
    onConfig: { type: Function, optional: true },
    onInfo: { type: Function, optional: true },
    onAI: { type: Function, optional: true },
    onExportCSV: { type: Function, optional: true },
    onExportImage: { type: Function, optional: true },
    onRender: { type: Function, optional: true },
};
ChartContainer.defaultProps = {
    height: "300px",
    width: "100%",
};

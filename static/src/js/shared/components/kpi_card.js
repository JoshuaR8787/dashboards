/** @odoo-module **/

import { Component } from "@odoo/owl";

export class KpiCard extends Component {
    setup() { }

    get trendClass() {
        if (!this.props.trend) return "";
        return this.props.trend === "up" ? "text-success" : "text-danger";
    }

    get trendIcon() {
        if (!this.props.trend) return "";
        return this.props.trend === "up" ? "fa-arrow-up" : "fa-arrow-down";
    }

    get statusClass() {
        if (!this.props.status) return "";
        return `status-${this.props.status}`;
    }

    onAction(action) {
        if (this.props.onAction) {
            this.props.onAction(action, this.props.id);
        }
    }

    onMoreInfo() {
        if (this.props.onMoreInfo) {
            this.props.onMoreInfo(this.props.id);
        }
    }
}

KpiCard.template = "production_dashboard_module_16.KpiCard";
KpiCard.props = {
    id: { type: String },
    title: { type: String },
    value: { type: [String, Number] },
    unit: { type: String, optional: true },
    target: { type: [String, Number], optional: true },
    difference: { type: [String, Number], optional: true },
    trend: { type: String, optional: true }, // "up", "down"
    status: { type: String, optional: true }, // "success", "warning", "danger"
    icon: { type: String, optional: true },
    showMore: { type: Boolean, optional: true },
    onAction: { type: Function, optional: true },
    onMoreInfo: { type: Function, optional: true },
};
KpiCard.defaultProps = {
    showMore: true,
};

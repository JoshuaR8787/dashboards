/** @odoo-module **/

import { Component } from "@odoo/owl";

export class AlertPanel extends Component {
    setup() { }

    get severityClass() {
        switch (this.props.severity) {
            case "info": return "alert-info";
            case "warning": return "alert-warning";
            case "danger": return "alert-danger";
            case "success": return "alert-success";
            default: return "alert-info";
        }
    }

    get iconClass() {
        switch (this.props.severity) {
            case "info": return "fa-info-circle";
            case "warning": return "fa-exclamation-triangle";
            case "danger": return "fa-exclamation-circle";
            case "success": return "fa-check-circle";
            default: return "fa-info-circle";
        }
    }

    onClose() {
        if (this.props.onClose) {
            this.props.onClose(this.props.id);
        }
    }

    onDetails() {
        if (this.props.onDetails) {
            this.props.onDetails(this.props.id);
        }
    }
}

AlertPanel.template = "production_dashboard_module_16.AlertPanel";
AlertPanel.props = {
    id: { type: String },
    title: { type: String },
    description: { type: String, optional: true },
    severity: { type: String, optional: true }, // "info", "warning", "danger", "success"
    onClose: { type: Function, optional: true },
    onDetails: { type: Function, optional: true },
};
AlertPanel.defaultProps = {
    severity: "info",
};

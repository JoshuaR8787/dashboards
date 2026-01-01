/** @odoo-module **/

import { Component, useState, onError } from "@odoo/owl";

export class ErrorBoundary extends Component {
    setup() {
        this.state = useState({
            hasError: false,
            error: null,
        });

        onError((error) => {
            console.error("ErrorBoundary caught an error:", error);
            this.state.hasError = true;
            this.state.error = error.message || "Unknown Error";
        });
    }

    onRetry() {
        this.state.hasError = false;
        this.state.error = null;
    }
}

ErrorBoundary.template = "production_dashboard_module_16.ErrorBoundary";
ErrorBoundary.props = {
    slots: { type: Object, optional: true },
};

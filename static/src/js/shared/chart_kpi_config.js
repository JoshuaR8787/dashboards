/** @odoo-module **/

import { Component, useState } from "@odoo/owl";

export class ChartKPIConfig extends Component {
    setup() {
        this.state = useState({
            chartType: 'line',
            smoothLines: true,
            showGrid: true,
            aggregation: 'daily',
            comparePeriod: false,
            palette: 'sismode_default',
            seriesVisibility: {
                produccion: true,
                rechazo: true
            }
        });
    }

    onSave() {
        if (this.props.onSave) {
            this.props.onSave(this.state);
        }
    }

    onCancel() {
        if (this.props.onCancel) {
            this.props.onCancel();
        }
    }
}

ChartKPIConfig.template = "production_dashboard_module_16.ChartKPIConfig";
ChartKPIConfig.props = {
    onSave: { type: Function, optional: true },
    onCancel: { type: Function, optional: true },
};

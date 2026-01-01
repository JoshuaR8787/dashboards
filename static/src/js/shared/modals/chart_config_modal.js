/** @odoo-module */

import { Component, useState } from "@odoo/owl";

export class ChartConfigModal extends Component {
    setup() {
        this.state = useState({
            activeTab: 'general',
            config: { ...this.props.config },
        });
    }

    onSave() {
        this.props.onSave(this.state.config);
    }
}

ChartConfigModal.template = "production_dashboard_module_16.ChartConfigModal";
ChartConfigModal.props = {
    config: { type: Object, optional: true },
    onClose: { type: Function },
    onSave: { type: Function },
};

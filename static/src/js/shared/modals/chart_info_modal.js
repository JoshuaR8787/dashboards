/** @odoo-module */

import { Component } from "@odoo/owl";

export class ChartInfoModal extends Component { }

ChartInfoModal.template = "production_dashboard_module_16.ChartInfoModal";
ChartInfoModal.props = {
    info: { type: Object, optional: true },
    onClose: { type: Function },
};

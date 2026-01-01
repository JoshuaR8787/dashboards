/** @odoo-module **/

import { Component } from "@odoo/owl";

export class ChartKPIInfo extends Component {
    setup() {
        this.info = {
            name: this.props.name || "KPI No especificado",
            code: this.props.code || "N/A",
            area: this.props.area || "Producción",
            description: this.props.description || "Sin descripción disponible.",
            formula: this.props.formula || "N/A",
            unit: this.props.unit || "Unidades",
            source: this.props.source || "iDempiere / Odoo",
            frequency: this.props.frequency || "Tiempo Real",
            responsible: this.props.responsible || "Admin SISMODE"
        };
    }

    onClose() {
        if (this.props.onClose) {
            this.props.onClose();
        }
    }
}

ChartKPIInfo.template = "production_dashboard_module_16.ChartKPIInfo";
ChartKPIInfo.props = {
    name: { type: String, optional: true },
    code: { type: String, optional: true },
    area: { type: String, optional: true },
    description: { type: String, optional: true },
    formula: { type: String, optional: true },
    unit: { type: String, optional: true },
    source: { type: String, optional: true },
    frequency: { type: String, optional: true },
    responsible: { type: String, optional: true },
    onClose: { type: Function, optional: true },
};

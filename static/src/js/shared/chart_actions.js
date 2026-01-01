/** @odoo-module */

import { Component, useState } from "@odoo/owl";

export class ChartActions extends Component {
    setup() {
        this.state = useState({
            showMenu: false
        });
    }

    toggleMenu() {
        this.state.showMenu = !this.state.showMenu;
    }

    closeMenu() {
        this.state.showMenu = false;
    }

    onExportCSV() {
        if (this.props.onExportCSV) {
            this.props.onExportCSV();
        }
        this.closeMenu();
    }

    onExportImage() {
        if (this.props.onExportImage) {
            this.props.onExportImage();
        }
        this.closeMenu();
    }
}

ChartActions.template = "production_dashboard_module_16.ChartActions";
ChartActions.props = {
    onConfig: { type: Function, optional: true },
    onInfo: { type: Function, optional: true },
    onAI: { type: Function, optional: true },
    onExportCSV: { type: Function, optional: true },
    onExportImage: { type: Function, optional: true },
};

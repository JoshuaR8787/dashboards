/** @odoo-module **/

import { Component } from "@odoo/owl";
import { UserBadge } from "../user_badge";

export class HeaderComponent extends Component {
    setup() {}

    onSearch(ev) {
        if (this.props.onSearch) {
            this.props.onSearch(ev.target.value);
        }
    }

    onToggleAdvancedFilters() {
        if (this.props.onToggleAdvancedFilters) {
            this.props.onToggleAdvancedFilters();
        }
    }
}

HeaderComponent.components = { UserBadge };
HeaderComponent.template = "production_dashboard_module_16.HeaderComponent";
HeaderComponent.props = {
    title: { type: String, optional: true },
    breadcrumb: { type: Array, optional: true },
    showSearch: { type: Boolean, optional: true },
    showImport: { type: Boolean, optional: true },
    showExport: { type: Boolean, optional: true },
    showNotifications: { type: Boolean, optional: true },
    onImport: { type: Function, optional: true },
    onExport: { type: Function, optional: true },
    onSearch: { type: Function, optional: true },
    onToggleAdvancedFilters: { type: Function, optional: true },
    showBackButton: { type: Boolean, optional: true },
    onReturnToMain: { type: Function, optional: true },
};
HeaderComponent.defaultProps = {
    showSearch: true,
    showImport: true,
    showExport: true,
    showNotifications: true,
};

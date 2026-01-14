/** @odoo-module **/

import { Component } from "@odoo/owl";

export class FilterToolbar extends Component {
    setup() { }

    getFieldDef(fieldName) {
        if (!this.props.filterConfig || !this.props.filterConfig.groups) return null;
        for (const group of this.props.filterConfig.groups) {
            const field = group.fields.find(f => f.name === fieldName);
            if (field) return field;
        }
        return null;
    }

    onBasicFilterChange(ev) {
        const { name, value, type, checked } = ev.target;
        const val = type === 'checkbox' ? checked : value;
        if (this.props.onFilterChange) {
            this.props.onFilterChange({ type: 'quick', field: name, value: val });
        }
    }

    onApplyFilters() {
        if (this.props.onApplyFilters) {
            this.props.onApplyFilters();
        }
    }

    onResetFilters() {
        if (this.props.onResetFilters) {
            this.props.onResetFilters();
        }
    }

    onSaveView() {
        if (this.props.onSaveView) {
            this.props.onSaveView();
        }
    }

    onImport() {
        if (this.props.onImport) {
            this.props.onImport();
        }
    }
}

FilterToolbar.template = "production_dashboard_module_16.FilterToolbar";
FilterToolbar.props = {
    filterConfig: { type: Object, optional: true },
    filters: { type: Object },
    onFilterChange: { type: Function, optional: true },
    onApplyFilters: { type: Function, optional: true },
    onResetFilters: { type: Function, optional: true },
    onSaveView: { type: Function, optional: true },
    onImport: { type: Function, optional: true },
};

/** @odoo-module */

import { Component } from "@odoo/owl";

export class DashboardPagination extends Component {
    get pages() {
        return Array.from({ length: this.props.totalPages }, (_, i) => i + 1);
    }
}

DashboardPagination.template = "production_dashboard_module_16.DashboardPagination";
DashboardPagination.props = {
    currentPage: { type: Number },
    totalPages: { type: Number },
    onPageChange: { type: Function },
};

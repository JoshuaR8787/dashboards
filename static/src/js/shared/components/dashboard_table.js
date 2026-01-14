/** @odoo-module **/

import { Component } from "@odoo/owl";
import { DashboardPagination } from "../dashboard_pagination";

export class DashboardTable extends Component {
    setup() { }

    onSort(column) {
        if (this.props.onSort) {
            this.props.onSort(column);
        }
    }

    onRowClick(row) {
        if (this.props.onRowClick) {
            this.props.onRowClick(row);
        }
    }

    onPageChange(page) {
        if (this.props.onPageChange) {
            this.props.onPageChange(page);
        }
    }
}

DashboardTable.components = { DashboardPagination };
DashboardTable.template = "production_dashboard_module_16.DashboardTable";
DashboardTable.props = {
    columns: { type: Array },
    data: { type: Array },
    pagination: { type: Object, optional: true },
    onSort: { type: Function, optional: true },
    onPageChange: { type: Function, optional: true },
    onRowClick: { type: Function, optional: true },
};

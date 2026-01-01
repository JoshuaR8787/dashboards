/** @odoo-module **/

import { Component } from "@odoo/owl";

export class Pagination extends Component {
    setup() { }

    get pages() {
        const pages = [];
        for (let i = 1; i <= this.props.totalPages; i++) {
            pages.push(i);
        }
        return pages;
    }

    onPageClick(page) {
        if (this.props.onPageChange) {
            this.props.onPageChange(page);
        }
    }
}

Pagination.template = "production_dashboard_module_16.Pagination";
Pagination.props = {
    currentPage: { type: Number },
    totalPages: { type: Number },
    onPageChange: { type: Function, optional: true },
};

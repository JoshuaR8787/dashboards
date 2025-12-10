/** @odoo-module */

import { Component, useState } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class DashboardLayout extends Component {
    setup() {
        this.action = useService("action");
        this.state = useState({
            sidebarOpen: false,
        });

        // Main Navigation Items (Top Bar)
        this.navItems = [
            { id: 'management', label: 'Gerencia', action: 'production_dashboard_module_16.dashboard_management_action' },
            { id: 'design', label: 'Diseño', action: 'production_dashboard_module_16.dashboard_design_action' },
            { id: 'planning', label: 'Planeación', action: 'production_dashboard_module_16.dashboard_planning_action' },
            { id: 'enlistment', label: 'Alistamiento', action: 'production_dashboard_module_16.dashboard_enlistment_action' },
            { id: 'raw_materials', label: 'Materia Prima', action: 'production_dashboard_module_16.dashboard_raw_materials_action' },
            { id: 'maintenance', label: 'Mantenimiento', action: 'production_dashboard_module_16.dashboard_maintenance_action' },
            { id: 'continuous_improvement', label: 'Mejora Continua', action: 'production_dashboard_module_16.dashboard_continuous_improvement_action' },
            { id: 'product', label: 'Producto', action: 'production_dashboard_module_16.dashboard_product_action' },
            { id: 'purchasing', label: 'Compras', action: 'production_dashboard_module_16.dashboard_purchasing_action' },
        ];

        // Sidebar Items (Contextual per dashboard, but generic defaults here)
        // Props should override or augment this if needed
        this.sidebarItems = this.props.sidebarItems || [
            { id: 'overview', label: 'Visión General', icon: 'fa fa-pie-chart' },
            { id: 'operations', label: 'Operaciones', icon: 'fa fa-cogs' },
            { id: 'analysis', label: 'Análisis IA', icon: 'fa fa-line-chart' },
            { id: 'reports', label: 'Reportes', icon: 'fa fa-file-text-o' },
        ];
    }

    toggleSidebar() {
        this.state.sidebarOpen = !this.state.sidebarOpen;
    }

    async onNavigate(actionXmlId) {
        try {
            await this.action.doAction(actionXmlId, { clear_breadcrumbs: true });
        } catch (e) {
            console.error("Navigation error:", e);
        }
    }

    onSidebarClick(sectionId) {
        if (this.props.onSectionChange) {
            this.props.onSectionChange(sectionId);
        }
        // Close sidebar on mobile after selection
        if (window.innerWidth < 768) {
            this.state.sidebarOpen = false;
        }
    }
}

DashboardLayout.template = "production_dashboard_module_16.DashboardLayout";
DashboardLayout.props = {
    activeArea: { type: String, optional: true },
    activeSection: { type: String, optional: true },
    sidebarItems: { type: Array, optional: true },
    onSectionChange: { type: Function, optional: true },
    slots: { type: Object, optional: true },
};

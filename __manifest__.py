{
    'name': 'Production Dashboard Module 16',
    'version': '1.0.1',
    'category': 'Manufacturing',
    'summary': 'Advanced Production Dashboards for SISMODE',
    'description': """
        Real-time production dashboards with advanced filtering, 
        pagination, and AI-powered analysis.
    """,
    'author': 'SISMODE',
    'website': 'https://www.sismode.com',
    'depends': ['base', 'web', 'mrp'],
    'data': [
        'security/ir.model.access.csv',
        'views/dashboard_actions.xml',
        'views/dashboard_menus.xml',
    ],
    'assets': {
        'web.assets_backend': [
            # Styles
            'production_dashboard_module_16/static/src/scss/dashboard_styles.scss',

            # Core Utilities & Services
            'production_dashboard_module_16/static/src/js/shared/dashboard_utils.js',
            'production_dashboard_module_16/static/src/js/shared/dashboard_data_service.js',
            'production_dashboard_module_16/static/src/js/shared/services/ai_service.js',
            'production_dashboard_module_16/static/src/js/shared/dashboard_filter_configs.js',
            
            # Resilience Layer
            'production_dashboard_module_16/static/src/js/shared/error_boundary.js',

            # Shared Components
            'production_dashboard_module_16/static/src/js/shared/dashboard_footer.js',
            'production_dashboard_module_16/static/src/js/shared/user_badge.js',
            'production_dashboard_module_16/static/src/js/shared/dashboard_pagination.js',
            'production_dashboard_module_16/static/src/js/shared/chart_actions.js',
            'production_dashboard_module_16/static/src/js/shared/modals/chart_info_modal.js',
            'production_dashboard_module_16/static/src/js/shared/modals/chart_config_modal.js',
            'production_dashboard_module_16/static/src/js/shared/modals/ai_modal.js',
            'production_dashboard_module_16/static/src/js/shared/modals/kpi_history_modal.js',
            'production_dashboard_module_16/static/src/js/shared/components/header.js',
            'production_dashboard_module_16/static/src/js/shared/components/filter_toolbar.js',
            'production_dashboard_module_16/static/src/js/shared/components/kpi_card.js',
            'production_dashboard_module_16/static/src/js/shared/components/chart_container.js',
            'production_dashboard_module_16/static/src/js/shared/components/dashboard_table.js',
            'production_dashboard_module_16/static/src/js/shared/components/alert_panel.js',
            'production_dashboard_module_16/static/src/js/shared/dashboard_layout.js',
            
            # Base & Layout
            'production_dashboard_module_16/static/src/js/shared/dashboard_base.js',
            
            # Dashboards
            'production_dashboard_module_16/static/src/js/management/dashboard_management.js',
            'production_dashboard_module_16/static/src/js/dashboard_engineering/dashboard_engineering.js',
            'production_dashboard_module_16/static/src/js/design/dashboard_design.js',
            'production_dashboard_module_16/static/src/js/planning/dashboard_planning.js',
            'production_dashboard_module_16/static/src/js/enlistment/dashboard_enlistment.js',
            'production_dashboard_module_16/static/src/js/maintenance/dashboard_maintenance.js',
            'production_dashboard_module_16/static/src/js/continuous_improvement/dashboard_continuous_improvement.js',
            'production_dashboard_module_16/static/src/js/product/dashboard_product.js',
            'production_dashboard_module_16/static/src/js/production/dashboard_production.js',
            'production_dashboard_module_16/static/src/js/purchasing/dashboard_purchasing.js',
            'production_dashboard_module_16/static/src/js/raw_materials/dashboard_raw_materials.js',

            # Templates (OWL)
            'production_dashboard_module_16/static/src/xml/shared/error_boundary.xml',
            'production_dashboard_module_16/static/src/xml/shared/user_badge.xml',
            'production_dashboard_module_16/static/src/xml/shared/dashboard_footer.xml',
            'production_dashboard_module_16/static/src/xml/shared/dashboard_pagination.xml',
            'production_dashboard_module_16/static/src/xml/shared/chart_actions.xml',
            'production_dashboard_module_16/static/src/xml/shared/modals/chart_info_modal.xml',
            'production_dashboard_module_16/static/src/xml/shared/modals/chart_config_modal.xml',
            'production_dashboard_module_16/static/src/xml/shared/modals/ai_modal.xml',
            'production_dashboard_module_16/static/src/xml/shared/modals/kpi_history_modal.xml',
            'production_dashboard_module_16/static/src/xml/shared/components/kpi_card.xml',
            'production_dashboard_module_16/static/src/xml/shared/components/chart_container.xml',
            'production_dashboard_module_16/static/src/xml/shared/components/header.xml',
            'production_dashboard_module_16/static/src/xml/shared/components/filter_toolbar.xml',
            'production_dashboard_module_16/static/src/xml/shared/components/dashboard_table.xml',
            'production_dashboard_module_16/static/src/xml/shared/components/alert_panel.xml',
            'production_dashboard_module_16/static/src/xml/shared/dashboard_layout.xml',
            'production_dashboard_module_16/static/src/xml/dashboard_template.xml',
        ],
    },
    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
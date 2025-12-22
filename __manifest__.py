{
    'name': 'Tablero de Control de Producción (SISMODE)',
    'version': '16.0.1.0.0',
    'category': 'Manufacturing',
    'summary': 'Dashboard de KPIs para el área de Producción e Ingeniería.',
    'depends': [
        'web',
        'mrp',
        'stock',
    ],
    'data': [
        'security/ir.model.access.csv',
        'views/dashboard_actions.xml',
        'views/dashboard_menus.xml',
    ],
    'qweb': [
        'static/src/xml/dashboard_templates.xml',
    ],
    'assets': {
        'web.assets_backend': [
            # JS and CSS only here
            'production_dashboard_module_16/static/src/js/shared/dashboard_utils.js',
            'production_dashboard_module_16/static/src/js/shared/dashboard_data_service.js',
            'production_dashboard_module_16/static/src/js/shared/dashboard_layout.js',
            'production_dashboard_module_16/static/src/js/dashboard_engineering/dashboard_engineering.js',
            'production_dashboard_module_16/static/src/js/management/dashboard_management.js',
            'production_dashboard_module_16/static/src/js/design/dashboard_design.js',
            'production_dashboard_module_16/static/src/js/planning/dashboard_planning.js',
            'production_dashboard_module_16/static/src/js/enlistment/dashboard_enlistment.js',
            'production_dashboard_module_16/static/src/js/raw_materials/dashboard_raw_materials.js',
            'production_dashboard_module_16/static/src/js/maintenance/dashboard_maintenance.js',
            'production_dashboard_module_16/static/src/js/continuous_improvement/dashboard_continuous_improvement.js',
            'production_dashboard_module_16/static/src/js/product/dashboard_product.js',
            'production_dashboard_module_16/static/src/js/purchasing/dashboard_purchasing.js',
        ],
        'web.assets_qweb': [
            # OWL / QWeb templates go here
            'production_dashboard_module_16/static/src/xml/dashboard_templates.xml',
        ],
    },
    'license': 'AGPL-3',
    'installable': True,
    'application': True,
}
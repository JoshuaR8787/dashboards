# -*- coding: utf-8 -*-
from odoo import http
from odoo.http import request
import json

class DashboardController(http.Controller):

    @http.route('/dashboard/save_config', type='json', auth='user', methods=['POST'])
    def save_config(self, dashboard_id, config_json):
        config = request.env['dashboard.configuration'].sudo().search([
            ('user_id', '=', request.env.user.id),
            ('dashboard_id', '=', dashboard_id)
        ], limit=1)
        
        if config:
            config.write({'config_json': json.dumps(config_json)})
        else:
            request.env['dashboard.configuration'].sudo().create({
                'user_id': request.env.user.id,
                'dashboard_id': dashboard_id,
                'config_json': json.dumps(config_json)
            })
        return {'status': 'success'}

    @http.route('/dashboard/get_config', type='json', auth='user', methods=['POST'])
    def get_config(self, dashboard_id):
        config = request.env['dashboard.configuration'].sudo().search([
            ('user_id', '=', request.env.user.id),
            ('dashboard_id', '=', dashboard_id)
        ], limit=1)
        
        if config:
            return {'status': 'success', 'config': json.loads(config.config_json)}
        return {'status': 'not_found'}

    @http.route('/dashboard/get_alerts', type='json', auth='user', methods=['POST'])
    def get_alerts(self, dashboard_id=None):
        domain = [('active', '=', True)]
        if dashboard_id:
            domain.append(('dashboard_id', '=', dashboard_id))
            
        alerts = request.env['dashboard.alert'].sudo().search(domain)
        return {
            'status': 'success',
            'alerts': [{
                'id': a.id,
                'name': a.name,
                'severity': a.severity,
                'threshold': a.threshold,
                'last_triggered': a.last_triggered
            } for a in alerts]
        }

    @http.route('/production_dashboard/api/dsh_bi_conversion_comercial', type='json', auth='user', methods=['POST'])
    def dsh_bi_conversion_comercial(self, **filters):
        """Commercial Conversion (BI)."""
        return self._call_dsh_adapter('dsh_bi_conversion_comercial', filters)

    @http.route('/production_dashboard/api/dsh_truput_op', type='json', auth='user', methods=['POST'])
    def dsh_truput_op(self, **filters):
        """Throughput per OP."""
        return self._call_dsh_adapter('dsh_truput_op', filters)

    # ========================================================================
    # SIMULATION SERVER PROXY
    # ========================================================================
    # Routes browser requests through Odoo to avoid CORS/security issues
    # Maps /simulation/api/iv_* to simulation server http://simulation:3000/api/iv_*
    
    def _proxy_to_simulation(self, endpoint):
        """
        Proxy method to forward requests to the simulation server.
        Avoids browser CORS and localhost resolution issues.
        
        Args:
            endpoint: The simulation endpoint path (e.g., '/api/iv_prod_kpis')
        
        Returns:
            JSON response from simulation server or error fallback
        """
        import requests
        import logging
        _logger = logging.getLogger(__name__)
        
        try:
            # Use Docker service name 'simulation' instead of 'localhost'
            # This works within the Docker network
            url = f'http://simulation:3000{endpoint}'
            _logger.info(f'[SISMODE Proxy] Forwarding to: {url}')
            
            response = requests.get(url, timeout=5)
            response.raise_for_status()
            
            data = response.json()
            _logger.info(f'[SISMODE Proxy] ✓ Success: {endpoint}')
            return data
            
        except requests.exceptions.Timeout:
            _logger.error(f'[SISMODE Proxy] Timeout: {endpoint}')
            return {'error': 'timeout', 'message': 'Simulation server timeout'}
        except requests.exceptions.ConnectionError:
            _logger.error(f'[SISMODE Proxy] Connection failed: {endpoint}')
            return {'error': 'connection', 'message': 'Cannot reach simulation server'}
        except Exception as e:
            _logger.error(f'[SISMODE Proxy] Error: {endpoint} - {str(e)}')
            return {'error': 'unknown', 'message': str(e)}

    # ========================================================================
    # PRODUCTION ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_prod_kpis', type='json', auth='user', methods=['POST'])
    def iv_prod_kpis(self):
        return self._proxy_to_simulation('/api/iv_prod_kpis')
    
    @http.route('/simulation/api/iv_prod_op_status', type='json', auth='user', methods=['POST'])
    def iv_prod_op_status(self):
        return self._proxy_to_simulation('/api/iv_prod_op_status')
    
    @http.route('/simulation/api/iv_prod_eng_kpis', type='json', auth='user', methods=['POST'])
    def iv_prod_eng_kpis(self):
        return self._proxy_to_simulation('/api/iv_prod_eng_kpis')
    
    @http.route('/simulation/api/iv_prod_lead_time_stats', type='json', auth='user', methods=['POST'])
    def iv_prod_lead_time_stats(self):
        return self._proxy_to_simulation('/api/iv_prod_lead_time_stats')
    
    @http.route('/simulation/api/iv_prod_conversion_accuracy', type='json', auth='user', methods=['POST'])
    def iv_prod_conversion_accuracy(self):
        return self._proxy_to_simulation('/api/iv_prod_conversion_accuracy')
    
    @http.route('/simulation/api/iv_prod_efficiency_trend', type='json', auth='user', methods=['POST'])
    def iv_prod_efficiency_trend(self):
        return self._proxy_to_simulation('/api/iv_prod_efficiency_trend')

    # ========================================================================
    # RAW MATERIALS ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_rmt_kpis', type='json', auth='user', methods=['POST'])
    def iv_rmt_kpis(self):
        return self._proxy_to_simulation('/api/iv_rmt_kpis')
    
    @http.route('/simulation/api/iv_rmt_inventory_dist', type='json', auth='user', methods=['POST'])
    def iv_rmt_inventory_dist(self):
        return self._proxy_to_simulation('/api/iv_rmt_inventory_dist')
    
    @http.route('/simulation/api/iv_rmt_consumption_trend', type='json', auth='user', methods=['POST'])
    def iv_rmt_consumption_trend(self):
        return self._proxy_to_simulation('/api/iv_rmt_consumption_trend')

    # ========================================================================
    # MAINTENANCE ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_maint_kpis', type='json', auth='user', methods=['POST'])
    def iv_maint_kpis(self):
        return self._proxy_to_simulation('/api/iv_maint_kpis')
    
    @http.route('/simulation/api/iv_maint_monthly_stats', type='json', auth='user', methods=['POST'])
    def iv_maint_monthly_stats(self):
        return self._proxy_to_simulation('/api/iv_maint_monthly_stats')
    
    @http.route('/simulation/api/iv_maint_availability_trend', type='json', auth='user', methods=['POST'])
    def iv_maint_availability_trend(self):
        return self._proxy_to_simulation('/api/iv_maint_availability_trend')

    # ========================================================================
    # PURCHASING ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_pur_kpis', type='json', auth='user', methods=['POST'])
    def iv_pur_kpis(self):
        return self._proxy_to_simulation('/api/iv_pur_kpis')
    
    @http.route('/simulation/api/iv_pur_spend_trend', type='json', auth='user', methods=['POST'])
    def iv_pur_spend_trend(self):
        return self._proxy_to_simulation('/api/iv_pur_spend_trend')
    
    @http.route('/simulation/api/iv_pur_supplier_dist', type='json', auth='user', methods=['POST'])
    def iv_pur_supplier_dist(self):
        return self._proxy_to_simulation('/api/iv_pur_supplier_dist')

    # ========================================================================
    # PRODUCT ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_pd_kpis', type='json', auth='user', methods=['POST'])
    def iv_pd_kpis(self):
        return self._proxy_to_simulation('/api/iv_pd_kpis')
    
    @http.route('/simulation/api/iv_pd_category_dist', type='json', auth='user', methods=['POST'])
    def iv_pd_category_dist(self):
        return self._proxy_to_simulation('/api/iv_pd_category_dist')
    
    @http.route('/simulation/api/iv_pd_launches_trend', type='json', auth='user', methods=['POST'])
    def iv_pd_launches_trend(self):
        return self._proxy_to_simulation('/api/iv_pd_launches_trend')

    # ========================================================================
    # PLANNING ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_plan_kpis', type='json', auth='user', methods=['POST'])
    def iv_plan_kpis(self):
        return self._proxy_to_simulation('/api/iv_plan_kpis')
    
    @http.route('/simulation/api/iv_plan_weekly_fulfillment', type='json', auth='user', methods=['POST'])
    def iv_plan_weekly_fulfillment(self):
        return self._proxy_to_simulation('/api/iv_plan_weekly_fulfillment')
    
    @http.route('/simulation/api/iv_plan_area_load', type='json', auth='user', methods=['POST'])
    def iv_plan_area_load(self):
        return self._proxy_to_simulation('/api/iv_plan_area_load')

    # ========================================================================
    # ENLISTMENT ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_enl_kpis', type='json', auth='user', methods=['POST'])
    def iv_enl_kpis(self):
        return self._proxy_to_simulation('/api/iv_enl_kpis')
    
    @http.route('/simulation/api/iv_enl_time_trend', type='json', auth='user', methods=['POST'])
    def iv_enl_time_trend(self):
        return self._proxy_to_simulation('/api/iv_enl_time_trend')
    
    @http.route('/simulation/api/iv_enl_daily_efficiency', type='json', auth='user', methods=['POST'])
    def iv_enl_daily_efficiency(self):
        return self._proxy_to_simulation('/api/iv_enl_daily_efficiency')

    # ========================================================================
    # DESIGN ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_design_kpis', type='json', auth='user', methods=['POST'])
    def iv_design_kpis(self):
        return self._proxy_to_simulation('/api/iv_design_kpis')
    
    @http.route('/simulation/api/iv_design_trend', type='json', auth='user', methods=['POST'])
    def iv_design_trend(self):
        return self._proxy_to_simulation('/api/iv_design_trend')
    
    @http.route('/simulation/api/iv_design_categories', type='json', auth='user', methods=['POST'])
    def iv_design_categories(self):
        return self._proxy_to_simulation('/api/iv_design_categories')

    # ========================================================================
    # MANAGEMENT ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_mg_kpis', type='json', auth='user', methods=['POST'])
    def iv_mg_kpis(self):
        return self._proxy_to_simulation('/api/iv_mg_kpis')
    
    @http.route('/simulation/api/iv_mg_delivery_performance', type='json', auth='user', methods=['POST'])
    def iv_mg_delivery_performance(self):
        return self._proxy_to_simulation('/api/iv_mg_delivery_performance')
    
    @http.route('/simulation/api/iv_mg_production_value', type='json', auth='user', methods=['POST'])
    def iv_mg_production_value(self):
        return self._proxy_to_simulation('/api/iv_mg_production_value')

    # ========================================================================
    # CONTINUOUS IMPROVEMENT ENDPOINTS
    # ========================================================================
    
    @http.route('/simulation/api/iv_ci_kpis', type='json', auth='user', methods=['POST'])
    def iv_ci_kpis(self):
        return self._proxy_to_simulation('/api/iv_ci_kpis')
    
    @http.route('/simulation/api/iv_ci_nc_list', type='json', auth='user', methods=['POST'])
    def iv_ci_nc_list(self):
        return self._proxy_to_simulation('/api/iv_ci_nc_list')
    
    @http.route('/simulation/api/iv_ci_pareto', type='json', auth='user', methods=['POST'])
    def iv_ci_pareto(self):
        return self._proxy_to_simulation('/api/iv_ci_pareto')
    
    @http.route('/simulation/api/iv_ci_reliability_trend', type='json', auth='user', methods=['POST'])
    def iv_ci_reliability_trend(self):
        return self._proxy_to_simulation('/api/iv_ci_reliability_trend')

    # ========================================================================
    # DSH_* ENDPOINTS (PRODUCTION DASHBOARD API)
    # ========================================================================
    # These endpoints map to iDempiere views/reports via dsh_adapters.py
    # They support both simulation mode (via simulation server) and real mode
    
    # === PRODUCTION AREA ===
    
    @http.route('/production_dashboard/api/dsh_rp_ordenesproduccion', type='json', auth='user', methods=['POST'])
    def dsh_rp_ordenesproduccion(self, **filters):
        """Production Orders Report (all orders)."""
        return self._call_dsh_adapter('dsh_rp_ordenesproduccion', filters)
    
    @http.route('/production_dashboard/api/dsh_op_cumplida', type='json', auth='user', methods=['POST'])
    def dsh_op_cumplida(self, **filters):
        """Completed Production Orders."""
        return self._call_dsh_adapter('dsh_op_cumplida', filters)
    
    @http.route('/production_dashboard/api/dsh_op', type='json', auth='user', methods=['POST'])
    def dsh_op(self, **filters):
        """Production Orders (Generic)."""
        return self._call_dsh_adapter('dsh_op', filters)
    
    @http.route('/production_dashboard/api/dsh_recurso_actual_v4', type='json', auth='user', methods=['POST'])
    def dsh_recurso_actual_v4(self, **filters):
        """Current Resource Status (v4)."""
        return self._call_dsh_adapter('dsh_recurso_actual_v4', filters)
    
    @http.route('/production_dashboard/api/dsh_visualizacion_recurso_actual_V12', type='json', auth='user', methods=['POST'])
    def dsh_visualizacion_recurso_actual_V12(self, **filters):
        """Resource Visualization (v12)."""
        return self._call_dsh_adapter('dsh_visualizacion_recurso_actual_V12', filters)
    
    @http.route('/production_dashboard/api/dsh_reporte_avance_produccion', type='json', auth='user', methods=['POST'])
    def dsh_reporte_avance_produccion(self, **filters):
        """Production Progress Report."""
        return self._call_dsh_adapter('dsh_reporte_avance_produccion', filters)
    
    @http.route('/production_dashboard/api/dsh_reporte_ordenes_trabajo', type='json', auth='user', methods=['POST'])
    def dsh_reporte_ordenes_trabajo(self, **filters):
        """Work Orders Report."""
        return self._call_dsh_adapter('dsh_reporte_ordenes_trabajo', filters)
    
    # === RAW MATERIALS / INVENTORY AREA ===
    
    @http.route('/production_dashboard/api/dsh_control_balance_mp', type='json', auth='user', methods=['POST'])
    def dsh_control_balance_mp(self, **filters):
        """Raw Material Balance Control."""
        return self._call_dsh_adapter('dsh_control_balance_mp', filters)
    
    @http.route('/production_dashboard/api/dsh_liberacion_mp_v4', type='json', auth='user', methods=['POST'])
    def dsh_liberacion_mp_v4(self, **filters):
        """Raw Material Release (v4)."""
        return self._call_dsh_adapter('dsh_liberacion_mp_v4', filters)
    
    @http.route('/production_dashboard/api/dsh_m_inventoryinternal', type='json', auth='user', methods=['POST'])
    def dsh_m_inventoryinternal(self, **filters):
        """Internal Inventory Report."""
        return self._call_dsh_adapter('dsh_m_inventoryinternal', filters)
    
    @http.route('/production_dashboard/api/dsh_bi_total_reporte_clr', type='json', auth='user', methods=['POST'])
    def dsh_bi_total_reporte_clr(self, **filters):
        """CLR Total Report (BI)."""
        return self._call_dsh_adapter('dsh_bi_total_reporte_clr', filters)
    
    # === MAINTENANCE AREA ===
    
    @http.route('/production_dashboard/api/dsh_reporteparosop5', type='json', auth='user', methods=['POST'])
    def dsh_reporteparosop5(self, **filters):
        """Downtime Report (OP5)."""
        return self._call_dsh_adapter('dsh_reporteparosop5', filters)
    
    @http.route('/production_dashboard/api/dsh_itoc_troqueles', type='json', auth='user', methods=['POST'])
    def dsh_itoc_troqueles(self, **filters):
        """Die/Tooling ITOC Report."""
        return self._call_dsh_adapter('dsh_itoc_troqueles', filters)
    
    # === COMMERCIAL / FINANCIAL AREA ===
    
    @http.route('/production_dashboard/api/dsh_AnexoVentas', type='json', auth='user', methods=['POST'])
    def dsh_AnexoVentas(self, **filters):
        """Sales Annex Report."""
        return self._call_dsh_adapter('dsh_AnexoVentas', filters)
    
    @http.route('/production_dashboard/api/dsh_Balance_Financiero_Margen_Operativo', type='json', auth='user', methods=['POST'])
    def dsh_Balance_Financiero_Margen_Operativo(self, **filters):
        """Financial Balance - Operating Margin."""
        return self._call_dsh_adapter('dsh_Balance_Financiero_Margen_Operativo', filters)
    
    @http.route('/production_dashboard/api/dsh_sis_fact_acct_activity', type='json', auth='user', methods=['POST'])
    def dsh_sis_fact_acct_activity(self, **filters):
        """Accounting Activity (SIS)."""
        return self._call_dsh_adapter('dsh_sis_fact_acct_activity', filters)
    
    # === ASSETS AREA ===
    
    @http.route('/production_dashboard/api/dsh_reporteactivosfijos', type='json', auth='user', methods=['POST'])
    def dsh_reporteactivosfijos(self, **filters):
        """Fixed Assets Report."""
        return self._call_dsh_adapter('dsh_reporteactivosfijos', filters)
    
    # ========================================================================
    # DSH_* ADAPTER HELPER
    # ========================================================================
    
    def _call_dsh_adapter(self, endpoint_name, filters=None):
        """
        Call dsh_* adapter function from simulation/endpoints/dsh_adapters.py
        
        This method now includes automatic endpoint name resolution via registry,
        handling all aliases and case variations transparently.
        
        Args:
            endpoint_name (str): Name of the dsh_* endpoint (may be alias or case variant)
            filters (dict): Filter parameters
        
        Returns:
            dict: Standardized response with ok, data, metadata
        """
        import logging
        _logger = logging.getLogger(__name__)
        
        try:
            # === STEP 1: Resolve endpoint name via registry ===
            # This handles all aliases and case variations automatically
            from odoo.addons.production_dashboard_module_16.services.endpoints import registry
            
            try:
                canonical_name = registry.resolve_endpoint(endpoint_name)
                _logger.info(f'[SISMODE] Resolved "{endpoint_name}" → "{canonical_name}"')
            except ValueError as e:
                _logger.error(f'[SISMODE] Endpoint resolution failed: {endpoint_name} - {str(e)}')
                return {
                    'ok': False,
                    'error_code': 'NOT_FOUND',
                    'message': f'Endpoint "{endpoint_name}" not found in registry',
                    'data': []
                }
            
            # === STEP 2: Get adapter function using canonical name ===
            from odoo.addons.production_dashboard_module_16.simulation.endpoints.dsh_adapters import get_adapter_function
            
            try:
                adapter_fn = get_adapter_function(canonical_name)
            except AttributeError as e:
                _logger.error(f'[SISMODE] Adapter not found for: {canonical_name} - {str(e)}')
                return {
                    'ok': False,
                    'error_code': 'ADAPTER_NOT_FOUND',
                    'message': f'Adapter for "{canonical_name}" not implemented',
                    'data': []
                }
            
            # === STEP 3: Call adapter with filters ===
            data = adapter_fn(filters)
            
            # === STEP 4: Return standardized response ===
            return {
                'ok': True,
                'data': data,
                'metadata': {
                    'record_count': len(data) if isinstance(data, list) else 1,
                    'mode': 'simulation',
                    'endpoint': canonical_name,
                    'requested_as': endpoint_name if endpoint_name != canonical_name else None
                }
            }
            
        except Exception as e:
            _logger.error(f'[SISMODE] Error calling {endpoint_name}: {str(e)}')
            return {
                'ok': False,
                'error_code': 'INTERNAL_ERROR',
                'message': str(e),
                'data': []
            }


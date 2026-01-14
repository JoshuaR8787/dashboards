# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request
from ..config import is_simulation_enabled
from ..endpoints.ci_simulator import CISimulator
from ..endpoints.management_simulator import ManagementSimulator
from ..endpoints.design_simulator import DesignSimulator
from ..endpoints.planning_simulator import PlanningSimulator
from ..endpoints.enlistment_simulator import EnlistmentSimulator
from ..endpoints.raw_materials_simulator import RawMaterialsSimulator
from ..endpoints.maintenance_simulator import MaintenanceSimulator
from ..endpoints.product_simulator import ProductSimulator
from ..endpoints.purchasing_simulator import PurchasingSimulator

class SimulationController(http.Controller):
    
    def _handle_sim_error(self, error, context="General"):
        """
        Master Maintenance Protocol: Standardized error handling for simulation.
        Provides industrial context to the frontend.
        """
        print(f"SISMODE-MMQP Error [{context}]: {str(error)}")
        return {
            'error': True,
            'message': f"Error en simulación ({context}): {str(error)}",
            'industrial_context': "Verifique la conexión con el servidor de datos o el estado del simulador.",
            'status': 'offline'
        }
    
    # --- Management Dashboard ---
    @http.route('/simulation/api/mg/kpis', type='json', auth='user')
    def get_mg_kpis(self):
        if not is_simulation_enabled('iv_mg_kpis'): return {}
        return ManagementSimulator.iv_mg_kpis()

    @http.route('/simulation/api/mg/performance', type='json', auth='user')
    def get_mg_performance(self):
        if not is_simulation_enabled('iv_mg_delivery_performance'): return {}
        return ManagementSimulator.iv_mg_delivery_performance()

    @http.route('/simulation/api/mg/financial', type='json', auth='user')
    def get_mg_financial(self):
        if not is_simulation_enabled('iv_mg_financial_impact'): return {}
        return ManagementSimulator.iv_mg_financial_impact()

    # --- Design Dashboard Endpoints ---
    @http.route('/simulation/api/ds/kpis', type='json', auth='user')
    def get_ds_kpis(self):
        if not is_simulation_enabled('iv_ds_kpis'): return {}
        return DesignSimulator.get_kpis()

    @http.route('/simulation/api/ds/status', type='json', auth='user')
    def get_ds_status(self):
        if not is_simulation_enabled('iv_ds_project_status'): return {}
        return DesignSimulator.get_project_status()

    @http.route('/simulation/api/ds/workload', type='json', auth='user')
    def get_ds_workload(self):
        if not is_simulation_enabled('iv_ds_workload'): return {}
        return DesignSimulator.get_workload()

    # --- Planning Dashboard Endpoints ---
    @http.route('/simulation/api/pl/kpis', type='json', auth='user')
    def get_pl_kpis(self):
        if not is_simulation_enabled('iv_pl_kpis'): return {}
        return PlanningSimulator.get_kpis()

    @http.route('/simulation/api/pl/schedule', type='json', auth='user')
    def get_pl_schedule(self):
        if not is_simulation_enabled('iv_pl_schedule'): return {}
        return PlanningSimulator.get_production_schedule()

    @http.route('/simulation/api/pl/resources', type='json', auth='user')
    def get_pl_resources(self):
        if not is_simulation_enabled('iv_pl_resources'): return {}
        return PlanningSimulator.get_resource_allocation()

    # --- Enlistment Dashboard Endpoints ---
    @http.route('/simulation/api/en/kpis', type='json', auth='user')
    def get_en_kpis(self):
        if not is_simulation_enabled('iv_en_kpis'): return {}
        return EnlistmentSimulator.get_kpis()

    @http.route('/simulation/api/en/prep_time', type='json', auth='user')
    def get_en_prep_time(self):
        if not is_simulation_enabled('iv_en_prep_time'): return {}
        return EnlistmentSimulator.get_preparation_time()

    @http.route('/simulation/api/en/materials', type='json', auth='user')
    def get_en_materials(self):
        if not is_simulation_enabled('iv_en_materials'): return {}
        return EnlistmentSimulator.get_material_readiness()

    # --- Raw Materials Dashboard Endpoints ---
    @http.route('/simulation/api/rm/kpis', type='json', auth='user')
    def get_rm_kpis(self):
        if not is_simulation_enabled('iv_rm_kpis'): return {}
        return RawMaterialsSimulator.get_kpis()

    @http.route('/simulation/api/rm/inventory', type='json', auth='user')
    def get_rm_inventory(self):
        if not is_simulation_enabled('iv_rm_inventory'): return {}
        return RawMaterialsSimulator.get_inventory_levels()

    @http.route('/simulation/api/rm/suppliers', type='json', auth='user')
    def get_rm_suppliers(self):
        if not is_simulation_enabled('iv_rm_suppliers'): return {}
        return RawMaterialsSimulator.get_supplier_performance()

    # --- Maintenance Dashboard Endpoints ---
    @http.route('/simulation/api/mt/kpis', type='json', auth='user')
    def get_mt_kpis(self):
        if not is_simulation_enabled('iv_mt_kpis'): return {}
        return MaintenanceSimulator.get_kpis()

    @http.route('/simulation/api/mt/equipment', type='json', auth='user')
    def get_mt_equipment(self):
        if not is_simulation_enabled('iv_mt_equipment'): return {}
        return MaintenanceSimulator.get_equipment_status()

    @http.route('/simulation/api/mt/work_orders', type='json', auth='user')
    def get_mt_work_orders(self):
        if not is_simulation_enabled('iv_mt_work_orders'): return {}
        return MaintenanceSimulator.get_work_orders()

    # --- Product Dashboard Endpoints ---
    @http.route('/simulation/api/pr/kpis', type='json', auth='user')
    def get_pr_kpis(self):
        if not is_simulation_enabled('iv_pr_kpis'): return {}
        return ProductSimulator.get_kpis()

    @http.route('/simulation/api/pr/quality', type='json', auth='user')
    def get_pr_quality(self):
        if not is_simulation_enabled('iv_pr_quality'): return {}
        return ProductSimulator.get_quality_trend()

    @http.route('/simulation/api/pr/defects', type='json', auth='user')
    def get_pr_defects(self):
        if not is_simulation_enabled('iv_pr_defects'): return {}
        return ProductSimulator.get_defect_distribution()

    # --- Purchasing Dashboard Endpoints ---
    @http.route('/simulation/api/pu/kpis', type='json', auth='user')
    def get_pu_kpis(self):
        if not is_simulation_enabled('iv_pu_kpis'): return {}
        return PurchasingSimulator.get_kpis()

    @http.route('/simulation/api/pu/orders', type='json', auth='user')
    def get_pu_orders(self):
        if not is_simulation_enabled('iv_pu_orders'): return {}
        return PurchasingSimulator.get_purchase_orders()

    @http.route('/simulation/api/pu/vendors', type='json', auth='user')
    def get_pu_vendors(self):
        if not is_simulation_enabled('iv_pu_vendors'): return {}
        return PurchasingSimulator.get_vendor_distribution()

    # --- Continuous Improvement Dashboard ---
    
    @http.route('/simulation/api/ci/kpis', type='json', auth='user')
    def get_ci_kpis(self):
        """Get Continuous Improvement KPIs"""
        if not is_simulation_enabled('iv_ci_kpis'):
            return {} # Or call real service
        return CISimulator.iv_ci_kpis()

    @http.route('/simulation/api/ci/nc_list', type='json', auth='user')
    def get_ci_nc_list(self):
        """Get Non-Conformities List"""
        if not is_simulation_enabled('iv_ci_nc_list'):
            return []
        return CISimulator.iv_ci_nc_list()

    @http.route('/simulation/api/ci/oee_daily', type='json', auth='user')
    def get_ci_oee_daily(self):
        """Get OEE Daily Trend"""
        if not is_simulation_enabled('iv_ci_oee_daily'):
            return []
        return CISimulator.iv_ci_oee_daily()

    @http.route('/simulation/api/ci/pareto', type='json', auth='user')
    def get_ci_pareto(self):
        """Get Pareto Defects Data"""
        if not is_simulation_enabled('iv_ci_pareto'):
            return {}
        return CISimulator.pareto_defects()
    
    # === NEW: dsh_* Endpoint Support (Hybrid Mode) ===
    
    @http.route('/simulation/api/dsh/<string:endpoint_name>', type='json', auth='user', methods=['POST'])
    def simulate_dsh_endpoint(self, endpoint_name, **kwargs):
        """
        Simulate dsh_* endpoint for hybrid fallback mode.
        
        Args:
            endpoint_name (str): Canonical dsh_* endpoint name
            **kwargs: Filter parameters (ignored for now, can be used for dynamic simulation)
        
        Returns:
            list|dict: Simulated data matching real endpoint contract
        """
        from ..endpoints.dsh_adapters import get_adapter_function
        
        try:
            # Get adapter function for this endpoint
            adapter_func = get_adapter_function(endpoint_name)
            
            # Call adapter with filters
            result = adapter_func(kwargs)
            
            return result
            
        except AttributeError:
            # Endpoint not found in adapters
            return {
                'simulated': True,
                'endpoint': endpoint_name,
                'error': f"Simulation not implemented for endpoint: {endpoint_name}",
                'records': []
            }
        except Exception as e:
            # Unexpected error
            return {
                'simulated': True,
                'endpoint': endpoint_name,
                'error': f"Simulation error: {str(e)}",
                'records': []
            }

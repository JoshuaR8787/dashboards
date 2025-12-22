# -*- coding: utf-8 -*-

"""
Simulation Configuration
------------------------
Central configuration for the Production Dashboard Simulation Engine.
Controls simulation modes, data ranges, and system behavior.
"""

# Global Simulation Switch
# Set to False to disable simulation and use real backend endpoints (future)
USE_SIMULATION = True

# Simulation Parameters
SIMULATION_CONFIG = {
    # Global Settings
    'refresh_interval': 5,  # Seconds (suggested for frontend polling)
    'random_seed': 42,      # For reproducible randomness (optional)
    
    # Time Settings
    'history_days': 30,     # How many days of history to generate for time-series
    'forecast_days': 7,     # How many days to forecast
    
    # Operational Limits (for consistency)
    'limits': {
        'oee_min': 60.0,
        'oee_max': 98.0,
        'scrap_max': 15.0,
        'efficiency_target': 85.0,
    },
    
    # Active Scenarios
    # 'normal', 'high_demand', 'quality_issues', 'maintenance_heavy', 'material_shortage'
    'current_scenario': 'normal',
    
    # Endpoint Toggles (True = Simulate, False = Real API/Mock)
    'endpoints': {
        'iv_prod_op_status': True,
        'iv_prod_times_by_op': True,
        'iv_prod_daily_kpi': True,
        'iv_pd_project_portfolio': True,
        'iv_plan_schedule': True,
        'iv_plan_load': True,
        'iv_enl_efficiency': True,
        'iv_rmt_kpi': True,
        'iv_ci_oee_daily': True,
        'iv_pur_supplier_score': True,
        'iv_maint_workorders': True,
    }
}

def is_simulation_enabled(endpoint_name=None):
    """
    Check if simulation is enabled globally or for a specific endpoint.
    """
    if not USE_SIMULATION:
        return False
    
    if endpoint_name:
        return SIMULATION_CONFIG['endpoints'].get(endpoint_name, True)
        
    return True

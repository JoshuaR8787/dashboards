# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Endpoint Registry
Single Source of Truth for all dsh_* endpoints

This registry defines all canonical dsh_* endpoints with metadata including:
- Area classification (production, maintenance, inventory, etc.)
- Primary filters supported
- Minimum response contract keys expected by front-end
- Aliases for backward compatibility and case-insensitive resolution
"""

# Canonical Endpoint Definitions
ENDPOINTS = [
    # === PRODUCTION AREA (8 endpoints) ===
    {
        'name': 'dsh_rp_ordenesproduccion',
        'area': 'production',
        'description': 'Production Orders Report',
        'view_name': 'dsh_rp_ordenesproduccion',
        'primary_filters': ['date_from', 'date_to', 'estado_actual'],
        'response_contract_keys': ['documentno', 'product_code', 'product_name', 'qty_ordenada', 'estado_actual', 'fecha_prometida'],
    },
    {
        'name': 'dsh_op_cumplida',
        'area': 'production',
        'description': 'Completed Production Orders',
        'view_name': 'dsh_op_cumplida',
        'primary_filters': ['date_from', 'date_to'],
        'response_contract_keys': ['documentno', 'qty_entregada', 'qty_scrap', 'fecha_terminada', 'cliente'],
    },
    {
        'name': 'dsh_recurso_actual_v4',
        'area': 'production',
        'description': 'Current Resource Status (v4)',
        'view_name': 'dsh_recurso_actual_v4',
        'primary_filters': ['resource_id'],
        'response_contract_keys': ['resource_name', 'status', 'current_op', 'utilization_pct'],
    },
    {
        'name': 'dsh_visualiza_rcs_v12',
        'area': 'production',
        'description': 'Resource Visualization (v12)',
        'view_name': 'dsh_visualiza_rcs_V12',
        'primary_filters': ['area', 'resource_id'],
        'response_contract_keys': ['resource_name', 'documentno', 'porcentaje_total', 'color', 'status'],
    },
    {
        'name': 'dsh_control_balance_mp',
        'area': 'production',
        'description': 'Raw Material Balance Control',
        'view_name': 'dsh_control_balance_mp',
        'primary_filters': ['material_code', 'date_from', 'date_to'],
        'response_contract_keys': ['material_code', 'material_name', 'balance', 'consumed', 'received'],
    },
    {
        'name': 'dsh_liberacion_materia_prima_v4',
        'area': 'production',
        'description': 'Raw Material Release (v4)',
        'view_name': 'dsh_liberacion_mp_v4',
        'primary_filters': ['op_codigo', 'date_from'],
        'response_contract_keys': ['op_codigo', 'material_code', 'qty_released', 'release_date', 'fecha_liberacion_sugerida'],
    },
    {
        'name': 'dsh_reporte_avance_produccion',
        'area': 'production',
        'description': 'Production Progress Report',
        'view_name': 'dsh_reporte_avance_produccion',
        'primary_filters': ['date_from', 'date_to', 'area'],
        'response_contract_keys': ['op_codigo', 'progress_pct', 'qty_produced', 'qty_pending'],
    },
    {
        'name': 'dsh_itoc_troqueles',
        'area': 'production',
        'description': 'Die/Tooling ITOC Report',
        'view_name': 'dsh_itoc_troqueles',
        'primary_filters': ['troquel_id'],
        'response_contract_keys': ['troquel_id', 'troquel_name', 'status', 'last_maintenance'],
    },
    {
        'name': 'dsh_op',
        'area': 'production',
        'description': 'Production Orders (Generic)',
        'view_name': 'dsh_op',
        'primary_filters': ['op_codigo', 'date_from', 'date_to'],
        'response_contract_keys': ['documentno', 'product_code', 'qty_ordenada', 'estado_actual'],
    },
    {
        'name': 'dsh_reporte_ordenes_trabajo',
        'area': 'production',
        'description': 'Work Orders Report',
        'view_name': 'dsh_reporte_ordenes_trabajo',
        'primary_filters': ['op_codigo', 'date_from', 'date_to', 'resource_id'],
        'response_contract_keys': ['documentno', 'tocworkcenter', 'datestart', 'datefinish', 'estado', 'line'],
    },
    
    # === MAINTENANCE AREA (1 endpoint) ===
    {
        'name': 'dsh_reporteparosop5',
        'area': 'maintenance',
        'description': 'Downtime Report (OP5)',
        'view_name': 'dsh_reporteparosOP5',
        'primary_filters': ['date_from', 'date_to', 'machine_id'],
        'response_contract_keys': ['machine_id', 'downtime_hours', 'reason', 'start_time', 'end_time'],
    },

    
    # === INVENTORY AREA (2 endpoints) ===
    {
        'name': 'dsh_m_inventoryinternal',
        'area': 'inventory',
        'description': 'Internal Inventory Report',
        'view_name': 'dsh_m_inventoryinternal',
        'primary_filters': ['warehouse_id', 'material_code'],
        'response_contract_keys': ['material_code', 'material_name', 'warehouse', 'qty_onhand', 'qty_reserved'],
    },
    {
        'name': 'dsh_bi_total_reporte_clr',
        'area': 'inventory',
        'description': 'CLR Total Report (BI)',
        'view_name': 'dsh_bi_total_reporte_clr',
        'primary_filters': ['date_from', 'date_to'],
        'response_contract_keys': ['material_code', 'total_consumed', 'total_received', 'variance'],
    },
    
    # === COMMERCIAL/FINANCE AREA (4 endpoints) ===
    {
        'name': 'dsh_anexoventas',
        'area': 'commercial_finance',
        'description': 'Sales Annex Report',
        'view_name': 'dsh_AnexoVentas',
        'primary_filters': ['date_from', 'date_to', 'client_id'],
        'response_contract_keys': ['client_name', 'invoice_no', 'amount', 'date'],
    },
    {
        'name': 'dsh_bi_conversion_comercial',
        'area': 'commercial_finance',
        'description': 'Commercial Conversion (BI)',
        'view_name': 'dsh_bi_conversion_comercial',
        'primary_filters': ['date_from', 'date_to'],
        'response_contract_keys': ['period', 'leads', 'conversions', 'conversion_rate'],
    },
    {
        'name': 'dsh_balance_financiero_margen_operativo',
        'area': 'commercial_finance',
        'description': 'Financial Balance - Operating Margin',
        'view_name': 'dsh_Balance_Financiero_Margen_Operativo',
        'primary_filters': ['date_from', 'date_to'],
        'response_contract_keys': ['period', 'revenue', 'costs', 'operating_margin_pct'],
    },
    {
        'name': 'dsh_sis_fact_acct_activity',
        'area': 'commercial_finance',
        'description': 'Accounting Activity (SIS)',
        'view_name': 'dsh_sis_fact_acct_activity',
        'primary_filters': ['date_from', 'date_to', 'account_id'],
        'response_contract_keys': ['account_id', 'account_name', 'debit', 'credit', 'balance'],
    },
    {
        'name': 'dsh_truput_op',
        'area': 'commercial_finance',
        'description': 'Throughput per OP',
        'view_name': 'dsh_truput_op',
        'primary_filters': ['op_codigo', 'date_from', 'date_to'],
        'response_contract_keys': ['op_codigo', 'throughput', 'cycle_time', 'efficiency'],
    },
    
    # === ASSETS AREA (1 endpoint) ===
    {
        'name': 'dsh_reporteactivosfijos',
        'area': 'assets',
        'description': 'Fixed Assets Report',
        'view_name': 'dsh_reporteactivosfijos',
        'primary_filters': ['asset_category'],
        'response_contract_keys': ['asset_id', 'asset_name', 'category', 'acquisition_date', 'book_value'],
    },
]

# Aliases for backward compatibility and case-insensitive resolution
ALIASES = {
    # Case variations - Production
    'dsh_OP_cumplida': 'dsh_op_cumplida',
    'dsh_Op_Cumplida': 'dsh_op_cumplida',
    'DSH_OP_CUMPLIDA': 'dsh_op_cumplida',
    'dsh_AnexoVentas': 'dsh_anexoventas',
    'dsh_ANEXOVENTAS': 'dsh_anexoventas',
    'DSH_REPORTEPAROSOP5': 'dsh_reporteparosop5',
    'dsh_reporteparosOP5': 'dsh_reporteparosop5',
    'dsh_reporteparosOp5': 'dsh_reporteparosop5',
    
    # Short names and abbreviations
    'dsh_liberacion_mp_v4': 'dsh_liberacion_materia_prima_v4',
    'dsh_visualizacion_recurso_actual_v12': 'dsh_visualiza_rcs_v12',
    'dsh_visualiza_rcs_V12': 'dsh_visualiza_rcs_v12',
    'dsh_visualizacion_recurso_actual_V12': 'dsh_visualiza_rcs_v12',
    
    # Legacy iv_* to dsh_* mapping (for gradual migration)
    'iv_prod_op_status': 'dsh_op_cumplida',
    'iv_prod_kpis': 'dsh_rp_ordenesproduccion',
    'iv_rmt_kpis': 'dsh_control_balance_mp',
    'iv_maint_kpis': 'dsh_reporteparosop5',
}

# Build lookup index for fast access
_ENDPOINT_INDEX = {ep['name']: ep for ep in ENDPOINTS}


def resolve_endpoint(name):
    """
    Resolve endpoint name to canonical form.
    
    Args:
        name (str): Endpoint name (may be alias or case-variant)
    
    Returns:
        str: Canonical endpoint name (lowercase dsh_*)
    
    Raises:
        ValueError: If endpoint not found
    """
    if not name:
        raise ValueError("Endpoint name cannot be empty")
    
    # Normalize to lowercase
    name_lower = name.lower()
    
    # Check if already canonical
    if name_lower in _ENDPOINT_INDEX:
        return name_lower
    
    # Check aliases (case-insensitive)
    for alias, canonical in ALIASES.items():
        if alias.lower() == name_lower:
            return canonical
    
    # Not found
    raise ValueError(f"Endpoint '{name}' not found in registry. Available: {list(_ENDPOINT_INDEX.keys())}")


def is_supported(name):
    """
    Check if endpoint is supported.
    
    Args:
        name (str): Endpoint name
    
    Returns:
        bool: True if supported, False otherwise
    """
    try:
        resolve_endpoint(name)
        return True
    except ValueError:
        return False


def get_metadata(name):
    """
    Get endpoint metadata.
    
    Args:
        name (str): Endpoint name (may be alias)
    
    Returns:
        dict: Endpoint metadata
    
    Raises:
        ValueError: If endpoint not found
    """
    canonical = resolve_endpoint(name)
    return _ENDPOINT_INDEX[canonical].copy()


def list_by_area(area):
    """
    List all endpoints in a specific area.
    
    Args:
        area (str): Area name (production, maintenance, inventory, commercial_finance, assets)
    
    Returns:
        list: List of endpoint metadata dicts
    """
    return [ep for ep in ENDPOINTS if ep['area'] == area]


def list_all_areas():
    """
    Get list of all unique areas.
    
    Returns:
        list: Sorted list of area names
    """
    return sorted(set(ep['area'] for ep in ENDPOINTS))


def get_view_name(endpoint_name):
    """
    Get iDempiere view name for an endpoint.
    
    Args:
        endpoint_name (str): Endpoint name
    
    Returns:
        str: iDempiere view name
    """
    metadata = get_metadata(endpoint_name)
    return metadata['view_name']


def validate_filters(endpoint_name, filters):
    """
    Validate that provided filters are supported by the endpoint.
    
    Args:
        endpoint_name (str): Endpoint name
        filters (dict): Filter parameters
    
    Returns:
        tuple: (is_valid, unsupported_filters)
    """
    metadata = get_metadata(endpoint_name)
    supported = set(metadata['primary_filters'])
    provided = set(filters.keys())
    unsupported = provided - supported
    
    return (len(unsupported) == 0, list(unsupported))


# Module-level convenience
def get_all_endpoints():
    """Get list of all canonical endpoint names."""
    return list(_ENDPOINT_INDEX.keys())


def get_endpoint_count():
    """Get total number of registered endpoints."""
    return len(ENDPOINTS)

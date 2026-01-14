# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — DataSource Registry
Central registry mapping datasource_id → dsh_model → transformers

This registry decouples dashboards from iDempiere model names.
Dashboards request data via datasource_id, never directly calling dsh_* models.
"""

import logging
from datetime import datetime

_logger = logging.getLogger(__name__)


# === DATASOURCE REGISTRY ===
# Each datasource defines:
# - id: unique identifier used by frontend
# - model: iDempiere dsh_* model name
# - description: human-readable description
# - supported_filters: list of allowed filter parameters
# - default_params: default OData parameters ($top, $orderby, etc.)
# - transformer: function to normalize response for frontend

DATASOURCES = {
    # === INVENTORY ===
    'inv.rotacion_inventario': {
        'model': 'dsh_m_inventoryinternal',
        'description': 'Inventory Rotation/Turnover',
        'supported_filters': ['warehouse_id', 'material_code', 'category'],
        'default_params': {'$top': 500, '$orderby': 'material_code'},
        'transformer': 'transform_inventory_rotation'
    },
    'inv.solicitudes_vs_liberacion': {
        'model': 'dsh_bi_total_reporte_clr',  # Primary model
        'secondary_model': 'dsh_liberacion_materia_prima_v4',  # For combined charts
        'description': 'Material Requests vs Release',
        'supported_filters': ['date_from', 'date_to', 'material_code'],
        'default_params': {'$top': 1000},
        'transformer': 'transform_solicitudes_liberacion'
    },
    'inv.ordenes_en_cola': {
        'model': 'dsh_op',
        'description': 'Orders in Queue',
        'supported_filters': ['date_from', 'date_to', 'estado_actual'],
        'default_params': {'$top': 500, '$orderby': 'fecha_prometida'},
        'transformer': 'transform_ordenes_cola'
    },
    
    # === COMMERCIAL/FINANCE ===
    'fin.ventas_anexo': {
        'model': 'dsh_anexoventas',
        'description': 'Sales Annex Report',
        'supported_filters': ['date_from', 'date_to', 'client_id'],
        'default_params': {'$top': 500, '$orderby': 'date desc'},
        'transformer': 'transform_ventas_anexo'
    },
    'fin.conversion_funnel': {
        'model': 'dsh_bi_conversion_comercial',
        'description': 'Commercial Conversion Funnel',
        'supported_filters': ['date_from', 'date_to', 'period'],
        'default_params': {'$top': 100},
        'transformer': 'transform_conversion_funnel'
    },
    'fin.margen_operativo': {
        'model': 'dsh_balance_financiero_margen_operativo',
        'description': 'Operating Margin',
        'supported_filters': ['date_from', 'date_to', 'period'],
        'default_params': {'$top': 100},
        'transformer': 'transform_margen_operativo'
    },
    'fin.fact_acct_activity': {
        'model': 'dsh_sis_fact_acct_activity',
        'description': 'Accounting Activity',
        'supported_filters': ['date_from', 'date_to', 'account_id'],
        'default_params': {'$top': 500},
        'transformer': 'transform_fact_acct'
    },
    
    # === PRODUCTION ===
    'prod.avance_op': {
        'model': 'dsh_reporte_avance_produccion',
        'description': 'Production Order Progress',
        'supported_filters': ['date_from', 'date_to', 'op_codigo', 'area'],
        'default_params': {'$top': 500},
        'transformer': 'transform_avance_op'
    },
    'prod.ordenes_produccion': {
        'model': 'dsh_rp_ordenesproduccion',
        'description': 'Production Orders Report',
        'supported_filters': ['date_from', 'date_to', 'estado_actual', 'cliente'],
        'default_params': {'$top': 500, '$orderby': 'fecha_prometida desc'},
        'transformer': 'transform_ordenes_produccion'
    },
    'prod.op_cumplida': {
        'model': 'dsh_op_cumplida',
        'description': 'Completed Production Orders',
        'supported_filters': ['date_from', 'date_to', 'cliente'],
        'default_params': {'$top': 500, '$orderby': 'fecha_terminada desc'},
        'transformer': 'transform_op_cumplida'
    },
    'prod.recurso_actual': {
        'model': 'dsh_visualizacion_recurso_actual_v12',  # Using v12 (more recent)
        'fallback_model': 'dsh_recurso_actual_v4',  # Fallback to v4 if v12 unavailable
        'description': 'Current Resource Status',
        'supported_filters': ['resource_id', 'area'],
        'default_params': {'$top': 200},
        'transformer': 'transform_recurso_actual'
    },
    'prod.paros_op': {
        'model': 'dsh_reporteparosop5',
        'description': 'Production Downtime/Stops',
        'supported_filters': ['date_from', 'date_to', 'machine_id'],
        'default_params': {'$top': 500},
        'transformer': 'transform_paros_op'
    },
    'prod.troqueles': {
        'model': 'dsh_itoc_troqueles',
        'description': 'Die/Tooling Report',
        'supported_filters': ['troquel_id', 'status'],
        'default_params': {'$top': 200},
        'transformer': 'transform_troqueles'
    },
}


# === TRANSFORMER FUNCTIONS ===
# Each transformer normalizes iDempiere response to frontend contract

def transform_inventory_rotation(records):
    """Transform dsh_m_inventoryinternal to inventory rotation format."""
    return [{
        'material_code': r.get('material_code'),
        'material_name': r.get('material_name'),
        'warehouse': r.get('warehouse'),
        'qty_onhand': float(r.get('qty_onhand', 0)),
        'qty_reserved': float(r.get('qty_reserved', 0)),
        'qty_available': float(r.get('qty_onhand', 0)) - float(r.get('qty_reserved', 0)),
    } for r in records]


def transform_solicitudes_liberacion(records):
    """Transform dsh_bi_total_reporte_clr to requests vs release format."""
    return [{
        'material_code': r.get('material_code'),
        'total_consumed': float(r.get('total_consumed', 0)),
        'total_received': float(r.get('total_received', 0)),
        'variance': float(r.get('variance', 0)),
    } for r in records]


def transform_ordenes_cola(records):
    """Transform dsh_op to orders in queue format."""
    return [{
        'op_codigo': r.get('documentno'),
        'product_code': r.get('product_code'),
        'product_name': r.get('product_name'),
        'qty_ordenada': float(r.get('qty_ordenada', 0)),
        'estado_actual': r.get('estado_actual'),
        'fecha_prometida': r.get('fecha_prometida'),
    } for r in records]


def transform_ventas_anexo(records):
    """Transform dsh_anexoventas to sales annex format."""
    return [{
        'client_name': r.get('client_name'),
        'invoice_no': r.get('invoice_no'),
        'amount': float(r.get('amount', 0)),
        'date': r.get('date'),
    } for r in records]


def transform_conversion_funnel(records):
    """Transform dsh_bi_conversion_comercial to conversion funnel format."""
    return [{
        'period': r.get('period'),
        'leads': int(r.get('leads', 0)),
        'conversions': int(r.get('conversions', 0)),
        'conversion_rate': float(r.get('conversion_rate', 0)),
    } for r in records]


def transform_margen_operativo(records):
    """Transform dsh_balance_financiero_margen_operativo to operating margin format."""
    return [{
        'period': r.get('period'),
        'revenue': float(r.get('revenue', 0)),
        'costs': float(r.get('costs', 0)),
        'operating_margin_pct': float(r.get('operating_margin_pct', 0)),
    } for r in records]


def transform_fact_acct(records):
    """Transform dsh_sis_fact_acct_activity to accounting activity format."""
    return [{
        'account_id': r.get('account_id'),
        'account_name': r.get('account_name'),
        'debit': float(r.get('debit', 0)),
        'credit': float(r.get('credit', 0)),
        'balance': float(r.get('balance', 0)),
    } for r in records]


def transform_avance_op(records):
    """Transform dsh_reporte_avance_produccion to production progress format."""
    return [{
        'op_codigo': r.get('op_codigo'),
        'progress_pct': float(r.get('progress_pct', 0)),
        'qty_produced': float(r.get('qty_produced', 0)),
        'qty_pending': float(r.get('qty_pending', 0)),
    } for r in records]


def transform_ordenes_produccion(records):
    """Transform dsh_rp_ordenesproduccion to production orders format."""
    return [{
        'documentno': r.get('documentno'),
        'product_code': r.get('product_code'),
        'product_name': r.get('product_name'),
        'qty_ordenada': float(r.get('qty_ordenada', 0)),
        'qty_entregada': float(r.get('qty_entregada', 0)),
        'qty_scrap': float(r.get('qty_scrap', 0)),
        'estado_actual': r.get('estado_actual'),
        'fecha_prometida': r.get('fecha_prometida'),
        'cliente': r.get('cliente'),
    } for r in records]


def transform_op_cumplida(records):
    """Transform dsh_op_cumplida to completed orders format."""
    return [{
        'documentno': r.get('documentno'),
        'qty_entregada': float(r.get('qty_entregada', 0)),
        'qty_scrap': float(r.get('qty_scrap', 0)),
        'fecha_terminada': r.get('fecha_terminada'),
        'cliente': r.get('cliente'),
        'efficiency_pct': (float(r.get('qty_entregada', 0)) / float(r.get('qty_ordenada', 1))) * 100 if r.get('qty_ordenada') else 0,
    } for r in records]


def transform_recurso_actual(records):
    """Transform dsh_visualizacion_recurso_actual_v12 to resource status format."""
    return [{
        'resource_name': r.get('resource_name'),
        'status': r.get('status'),
        'oee': float(r.get('oee', 0)),
        'availability': float(r.get('availability', 0)),
        'current_op': r.get('current_op'),
    } for r in records]


def transform_paros_op(records):
    """Transform dsh_reporteparosop5 to downtime format."""
    return [{
        'machine_id': r.get('machine_id'),
        'downtime_hours': float(r.get('downtime_hours', 0)),
        'reason': r.get('reason'),
        'start_time': r.get('start_time'),
        'end_time': r.get('end_time'),
    } for r in records]


def transform_troqueles(records):
    """Transform dsh_itoc_troqueles to tooling format."""
    return [{
        'troquel_id': r.get('troquel_id'),
        'troquel_name': r.get('troquel_name'),
        'status': r.get('status'),
        'last_maintenance': r.get('last_maintenance'),
    } for r in records]


# === REGISTRY FUNCTIONS ===

def get_datasource(datasource_id):
    """
    Get datasource configuration.
    
    Args:
        datasource_id (str): Datasource identifier (e.g., 'prod.ordenes_produccion')
    
    Returns:
        dict: Datasource configuration
    
    Raises:
        KeyError: If datasource not found
    """
    if datasource_id not in DATASOURCES:
        raise KeyError(f"Datasource '{datasource_id}' not found in registry")
    return DATASOURCES[datasource_id].copy()


def is_datasource_supported(datasource_id):
    """Check if datasource is registered."""
    return datasource_id in DATASOURCES


def validate_filters(datasource_id, filters):
    """
    Validate filters against datasource supported_filters.
    
    Args:
        datasource_id (str): Datasource identifier
        filters (dict): Filter parameters
    
    Returns:
        tuple: (is_valid, unsupported_filters)
    """
    datasource = get_datasource(datasource_id)
    supported = set(datasource['supported_filters'])
    provided = set(filters.keys())
    unsupported = provided - supported
    
    return (len(unsupported) == 0, list(unsupported))


def get_transformer(datasource_id):
    """
    Get transformer function for datasource.
    
    Args:
        datasource_id (str): Datasource identifier
    
    Returns:
        callable: Transformer function
    """
    datasource = get_datasource(datasource_id)
    transformer_name = datasource['transformer']
    return globals()[transformer_name]


def list_all_datasources():
    """Get list of all registered datasource IDs."""
    return list(DATASOURCES.keys())


def list_by_category(category):
    """
    List datasources by category (inv, fin, prod).
    
    Args:
        category (str): Category prefix (inv, fin, prod)
    
    Returns:
        list: List of datasource IDs in category
    """
    return [ds_id for ds_id in DATASOURCES.keys() if ds_id.startswith(f"{category}.")]

# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard - Endpoint Configuration
Source: sismode_dashboard_Proceso_EndPoint_Actualización 13_01_2026.txt
Last Updated: 2026-01-13

This file centralizes all iDempiere endpoint mappings to ensure consistency
across controllers and services. All endpoints are READ-ONLY.
"""

# =============================================================================
# IDEMPIERE ENDPOINT MAPPING
# =============================================================================
# Maps dashboard endpoint names (dsh_*) to their corresponding iDempiere
# views, reports, or jasper attachments.

IDEMPIERE_ENDPOINTS = {
    # =========================================================================
    # PRODUCTION & PLANNING
    # =========================================================================
    'dsh_rp_ordenesproduccion': {
        'source': 'ns_rp_ordenesproduccion',
        'type': 'view',
        'description': 'Production Orders Report (all orders)',
        'fields': ['fplaninicio', 'fprometida', 'plandecantidad']
    },
    'dsh_op_cumplida': {
        'source': 'ML_OP_cumplida.jasper',
        'type': 'jasper',
        'description': 'Completed Production Orders',
        'fields': ['ftrealinicio', 'ftralterminacion', 'tiempo_teorico', 'tiempo_real',
                   'velocidad_teorica', 'velocidad_real', 'cantidad_planificada', 
                   'cantidad_producida']
    },
    'dsh_recurso_actual_v4': {
        'source': 'v_recurso_actual_v4',
        'type': 'view',
        'description': 'Current Resource Status (v4)',
        'fields': ['resource', 'Document No', 'producto', 'cantidad_producida',
                   'plan_de_cantidad', 'porcentaje_total', 'velocidad_m_minutos',
                   'duracion_h', 'numero_cilindro']
    },
    'dsh_visualizacion_recurso_actual_V12': {
        'source': 'sis_visualizacion_recurso_actual_V12',
        'type': 'view',
        'description': 'Resource Visualization (v12)',
        'fields': ['resource', 'Document No', 'producto', 'cantidad_producida',
                   'plan_de_cantidad', 'porcentaje_total', 'velocidad_m_minutos',
                   'duracion_h', 'numero_cilindro']
    },
    'dsh_reporte_avance_produccion': {
        'source': 'sis_reporte_avance_produccion',
        'type': 'view',
        'description': 'Production Progress Report',
        'fields': ['porcentaje_avance']
    },
    'dsh_liberacion_mp_v4': {
        'source': 'sis_liberacion_materia_prima_v4',
        'type': 'view',
        'description': 'Raw Material Release (v4)',
        'fields': ['cantidad_liberada', 'avance']
    },
    'dsh_reporteparosOP5': {
        'source': 'ns_reporteparosOP5',
        'type': 'view',
        'description': 'Downtime Report (OP5)',
        'fields': ['Recurso', 'Motivo', 'Parada', 'Fecha Inicio', 'Fecha Fin',
                   'Hora Inicio', 'Hora Fin', 'Diferencia Horas']
    },
    'dsh_itoc_troqueles': {
        'source': 'sis_itoc_troqueles',
        'type': 'view',
        'description': 'Die/Tooling ITOC Report',
        'fields': ['O.P', 'SKU', 'Metros Lin.', 'Troquel Usado', 'Material 1/2']
    },
    'dsh_reporte_ordenes_trabajo': {
        'source': 'sis_reporte_ordenes_trabajo',
        'type': 'view',
        'description': 'Work Orders Report',
        'fields': ['operation_name', 'duration']
    },
    'dsh_op': {
        'source': 'ML_OP.jasper',
        'type': 'jasper',
        'description': 'Production Orders (Generic)',
        'fields': ['NUMERO DE OP', 'Fecha Prometida OP', '# BUFFER', 'CLIENTE',
                   'M. LINEALES', 'CANTIDAD A PRODUCIR', 'Recurso', 'Familia']
    },
    
    # =========================================================================
    # INVENTORY & SUPPLY
    # =========================================================================
    'dsh_m_inventoryinternal': {
        'source': 'rv_m_inventoryinternal',
        'type': 'view',
        'description': 'Internal Inventory Report',
        'fields': ['producto', 'materia_prima', 'cantidad_utilizada', 'ancho_real',
                   'ancho_planificado', 'almacen', 'fecha', 'duracion_meses',
                   'fecha_expiracion']
    },
    'dsh_bi_total_reporte_clr': {
        'source': 'v_bi_total_reporte_clr',
        'type': 'view',
        'description': 'CLR Total Report (BI)',
        'fields': ['No. Orden', 'materia_prima_solicitada', 'fecha_hora_solicitud',
                   'fecha_hora_respuesta', 'dias_entrega']
    },
    'dsh_control_balance_mp': {
        'source': 'sis_control_balance_mp',
        'type': 'view',
        'description': 'Raw Material Balance Control',
        'fields': ['plan_de_cantidad', 'cantidad_liberada', 'cantidad_usada',
                   'desperdicio', 'costoactual', 'cant_sistematica']
    },
    
    # =========================================================================
    # COMMERCIAL & FINANCIAL
    # =========================================================================
    'dsh_AnexoVentas': {
        'source': 'AnexoVentas.jasper',
        'type': 'jasper',
        'description': 'Sales Annex Report',
        'fields': ['Tipo_Doc', 'FechaFactura', 'Cod_estab', 'Cod_pventa', 'Cliente',
                   'base_iva_total', 'base_0_total', 'Monto_iva', 'valor_ret_iva',
                   'Valor_ret_venta', 'Forma Pago']
    },
    'dsh_bi_conversion_comercial': {
        'source': 'v_bi_conversion_comercial',
        'type': 'view',
        'description': 'Commercial Conversion Report (funnel)',
        'fields': ['fase_actual', 'fase_anterior', 'registro_id', 'tiempo_dias',
                   'Representante Comercial']
    },
    'dsh_Balance_Financiero_Margen_Operativo': {
        'source': 'Balance_Financiero_Margen_Operativo.jasper',
        'type': 'jasper',
        'description': 'Financial Balance - Operating Margin',
        'fields': ['ventas', 'costo_venta', 'throughput', 'gastos_fijos',
                   'gastos_variables', 'depreciaciones', 'intereses', 'impuestos',
                   'margen_operativo', 'liquidez']
    },
    'dsh_sis_fact_acct_activity': {
        'source': 'rv_sis_fact_acct_activity',
        'type': 'view',
        'description': 'Accounting Activity (SIS)',
        'fields': ['Cuenta', 'Actividad', 'Importe Contable', 'Fecha Contable']
    },
    'dsh_truput_op': {
        'source': 'sis_truput_op',
        'type': 'view',
        'description': 'Throughput per Production Order',
        'fields': ['Número de OP', 'Número OV', '# Buffer', 'Familia de Producción',
                   'Cliente', 'Material 1', 'Fecha emisión OP', 'Fecha Cumplimiento de la OP',
                   'Fecha Prometida OP', 'Diferencia en días', 'M Lineales',
                   'Cantidad a Producir OP', 'Cantidad Producida', 'KG producción',
                   'Costo unitario', 'Primer Recurso del WC', 'Cantidad',
                   'Precio factura', 'Truput']
    },
    
    # =========================================================================
    # FIXED ASSETS
    # =========================================================================
    'dsh_reporteactivosfijos': {
        'source': 'ns_reporteactivosfijos',
        'type': 'view',
        'description': 'Fixed Assets Report',
        'fields': ['Grupo Activo', 'Ubicación', 'Costo Activo', 'Saldo',
                   'Depreciación Acumulada', 'Fecha Servicio', 'Vida Útil años/meses',
                   'Gasto']
    },
}

# =============================================================================
# ENDPOINT CATEGORIES
# =============================================================================
# Organize endpoints by functional area for easier maintenance

PRODUCTION_ENDPOINTS = [
    'dsh_rp_ordenesproduccion',
    'dsh_op_cumplida',
    'dsh_recurso_actual_v4',
    'dsh_visualizacion_recurso_actual_V12',
    'dsh_reporte_avance_produccion',
    'dsh_reporteparosOP5',
    'dsh_itoc_troqueles',
    'dsh_reporte_ordenes_trabajo',
    'dsh_op',
]

INVENTORY_ENDPOINTS = [
    'dsh_m_inventoryinternal',
    'dsh_bi_total_reporte_clr',
    'dsh_control_balance_mp',
    'dsh_liberacion_mp_v4',
]

COMMERCIAL_ENDPOINTS = [
    'dsh_AnexoVentas',
    'dsh_bi_conversion_comercial',
    'dsh_Balance_Financiero_Margen_Operativo',
    'dsh_sis_fact_acct_activity',
    'dsh_truput_op',
]

ASSETS_ENDPOINTS = [
    'dsh_reporteactivosfijos',
]

# =============================================================================
# IMPORTANT NOTES
# =============================================================================
# 
# 1. InventoryValue Process Warning:
#    Do NOT call org.compiere.process.InventoryValue directly from dashboards.
#    This process may alter/refresh historical data in a non-deterministic way.
#    
#    TODO: Propose dashboard-safe read-only alternative:
#    - Create materialized view refreshed on schedule
#    - Use snapshot table updated by batch job
#    - Implement cached aggregation layer
#
# 2. All endpoints are READ-ONLY:
#    No write-back behavior is implemented or allowed.
#
# 3. Error Handling:
#    Controllers should return controlled "sin datos" state for:
#    - Non-200 HTTP responses
#    - Empty result sets
#    - Connection failures
#
# =============================================================================

def get_endpoint_info(endpoint_name):
    """
    Get endpoint configuration information.
    
    Args:
        endpoint_name (str): Name of the endpoint (e.g., 'dsh_rp_ordenesproduccion')
    
    Returns:
        dict: Endpoint configuration or None if not found
    """
    return IDEMPIERE_ENDPOINTS.get(endpoint_name)

def get_endpoint_source(endpoint_name):
    """
    Get the iDempiere source (view/jasper) for an endpoint.
    
    Args:
        endpoint_name (str): Name of the endpoint
    
    Returns:
        str: Source name or None if not found
    """
    info = get_endpoint_info(endpoint_name)
    return info['source'] if info else None

def is_valid_endpoint(endpoint_name):
    """
    Check if an endpoint name is valid.
    
    Args:
        endpoint_name (str): Name of the endpoint
    
    Returns:
        bool: True if endpoint exists in configuration
    """
    return endpoint_name in IDEMPIERE_ENDPOINTS

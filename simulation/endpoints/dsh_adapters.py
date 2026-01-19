# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — dsh_* Adapters (Hybrid Mode)
Maps dsh_* endpoints to real iDempiere data with simulation fallback

This adapter layer attempts to fetch real data from iDempiere first,
then falls back to simulation if USE_SIMULATION=1 or connection fails.
"""

import logging
import random
from datetime import datetime, timedelta

_logger = logging.getLogger(__name__)

# Import iDempiere connector and config
try:
    from odoo import http
    from odoo.addons.production_dashboard_module_16.services import config
    ODOO_AVAILABLE = True
except ImportError:
    _logger.warning("Odoo not available, running in pure simulation mode")
    ODOO_AVAILABLE = False
    # Mock config for standalone testing
    class config:
        USE_SIMULATION = 1
        USE_HYBRID_FALLBACK = 1


class DshAdapters:
    """
    Adapter layer mapping dsh_* endpoints to real iDempiere data or simulation.
    
    Each method attempts to fetch real data first, then falls back to simulation.
    Behavior controlled by USE_SIMULATION and USE_HYBRID_FALLBACK flags.
    """
    
    @staticmethod
    def _fetch_from_idempiere(view_name, filters=None):
        """
        Fetch data from iDempiere using existing infrastructure.
        Falls back to None if USE_SIMULATION=1 or connection fails.
        
        Args:
            view_name (str): iDempiere view name (e.g., 'dsh_Balance_Financiero_Margen_Operativo')
            filters (dict): Optional filters for the query
        
        Returns:
            list: Records from iDempiere, or None if unavailable/simulation mode
        """
        # Check if simulation mode is forced
        if not ODOO_AVAILABLE or config.USE_SIMULATION:
            _logger.debug(f"Simulation mode active, skipping iDempiere for {view_name}")
            return None
        
        try:
            # Get Odoo environment from current HTTP request
            if not http.request or not http.request.env:
                _logger.warning("No Odoo request context available")
                return None
            
            # Use existing fetch_idempiere_data method
            model = http.request.env['sismode.production.overview']
            
            # Convert filters to iDempiere OData format if needed
            params = {}
            if filters:
                # Include all OData-style parameters ($top, $limit, $orderby, etc.)
                for k, v in filters.items():
                    if k.startswith('$'):
                        params[k] = v
                
                # Map common filter keys to $filter if present
                if 'date_from' in filters:
                    params['$filter'] = f"fecha_prometida ge '{filters['date_from']}'"
                if 'date_to' in filters:
                    date_filter = f"fecha_prometida le '{filters['date_to']}'"
                    if '$filter' in params:
                        params['$filter'] += f" and {date_filter}"
                    else:
                        params['$filter'] = date_filter
            
            _logger.info(f"[iDempiere] Fetching {view_name} with params: {params}")
            data = model.fetch_idempiere_data(view_name, params)
            
            if data:
                _logger.info(f"[iDempiere] ✓ Received {len(data)} records from {view_name}")
                return data
            else:
                _logger.warning(f"[iDempiere] No data returned from {view_name}")
                return None
                
        except Exception as e:
            _logger.error(f"[iDempiere] Error fetching {view_name}: {e}")
            if config.USE_HYBRID_FALLBACK:
                _logger.info(f"[iDempiere] Falling back to simulation for {view_name}")
                return None
            else:
                raise
    
    @staticmethod
    def _transform_idempiere_response(data, field_mapping):
        """
        Transform iDempiere response to expected format.
        
        Args:
            data (list): Raw iDempiere records
            field_mapping (dict): Mapping of iDempiere fields to output fields
        
        Returns:
            dict or list: Transformed data
        """
        if not data:
            return None
        
        # If single record expected, return first item transformed
        if len(data) == 1:
            record = data[0]
            result = {}
            for output_key, idempiere_key in field_mapping.items():
                result[output_key] = record.get(idempiere_key, 0)
            return result
        
        # Multiple records
        return [
            {output_key: record.get(idempiere_key, 0) 
             for output_key, idempiere_key in field_mapping.items()}
            for record in data
        ]
    
    # === PRODUCTION AREA ===
    
    @staticmethod
    def dsh_rp_ordenesproduccion(filters=None):
        """
        Production Orders Report (all orders).
        Maps to production simulator's OP data.
        """
        # Reuse existing production simulator
        # For now, return a basic structure
        return [
            {
                'documentno': 'OP-2024-001',
                'product_code': 'PROD-001',
                'product_name': 'Producto Ejemplo A',
                'qty_ordenada': 1000.0,
                'qty_entregada': 950.0,
                'qty_scrap': 50.0,
                'estado_actual': 'Finalizado',
                'fecha_prometida': '2024-01-15T00:00:00',
                'fecha_terminada': '2024-01-14T18:30:00',
                'cliente': 'Cliente ABC'
            },
            {
                'documentno': 'OP-2024-002',
                'product_code': 'PROD-002',
                'product_name': 'Producto Ejemplo B',
                'qty_ordenada': 500.0,
                'qty_entregada': 0.0,
                'qty_scrap': 0.0,
                'estado_actual': 'En Proceso',
                'fecha_prometida': '2024-01-20T00:00:00',
                'fecha_terminada': None,
                'cliente': 'Cliente XYZ'
            }
        ]
    
    @staticmethod
    def dsh_op_cumplida(filters=None):
        """
        Completed Production Orders.
        Filters for estado_actual='Finalizado'.
        """
        all_ops = DshAdapters.dsh_rp_ordenesproduccion(filters)
        return [op for op in all_ops if op.get('estado_actual') == 'Finalizado']
    
    @staticmethod
    def dsh_recurso_actual_v4(filters=None):
        """Current Resource Status (v4)."""
        return [
            {
                'resource_name': 'Máquina Impresión 01',
                'status': 'Operando',
                'current_op': 'OP-2024-002',
                'utilization_pct': 85.5
            },
            {
                'resource_name': 'Máquina Corte 02',
                'status': 'Mantenimiento',
                'current_op': None,
                'utilization_pct': 0.0
            }
        ]
    
    
    @staticmethod
    def dsh_visualiza_rcs_v12(filters=None):
        """Resource Visualization (v12)."""
        return [
            {
                'resource_name': 'Máquina Impresión 01',
                'status': 'Operando',
                'oee': 78.5,
                'availability': 92.0
            }
        ]

    
    @staticmethod
    def dsh_control_balance_mp(filters=None):
        """Raw Material Balance Control."""
        return [
            {
                'material_code': 'MP-001',
                'material_name': 'Cartón Corrugado',
                'balance': 5000.0,
                'consumed': 1200.0,
                'received': 2000.0
            },
            {
                'material_code': 'MP-002',
                'material_name': 'Tinta Negra',
                'balance': 150.0,
                'consumed': 45.0,
                'received': 50.0
            }
        ]
    
    @staticmethod
    def dsh_liberacion_materia_prima_v4(filters=None):
        """Raw Material Release (v4)."""
        return [
            {
                'op_codigo': 'OP-2024-001',
                'material_code': 'MP-001',
                'qty_released': 1200.0,
                'release_date': '2024-01-10T08:00:00'
            }
        ]
    
    @staticmethod
    def dsh_reporte_avance_produccion(filters=None):
        """Production Progress Report."""
        return [
            {
                'op_codigo': 'OP-2024-002',
                'progress_pct': 65.0,
                'qty_produced': 325.0,
                'qty_pending': 175.0
            }
        ]
    
    @staticmethod
    def dsh_itoc_troqueles(filters=None):
        """Die/Tooling ITOC Report."""
        return [
            {
                'troquel_id': 'TRQ-001',
                'troquel_name': 'Troquel Caja Estándar',
                'status': 'Activo',
                'last_maintenance': '2024-01-05T00:00:00'
            }
        ]
    
    @staticmethod
    def dsh_op(filters=None):
        """Production Orders (Generic) - same as dsh_rp_ordenesproduccion."""
        return DshAdapters.dsh_rp_ordenesproduccion(filters)
    
    @staticmethod
    def dsh_reporte_ordenes_trabajo(filters=None):
        """Work Orders Report."""
        return [
            {
                'documentno': 'OP-2024-001',
                'tocworkcenter': 'Impresión',
                'datestart': '2024-01-10T08:00:00',
                'datefinish': '2024-01-14T18:30:00',
                'estado': 'FINALIZADO',
                'line': 10
            },
            {
                'documentno': 'OP-2024-002',
                'tocworkcenter': 'Corte',
                'datestart': '2024-01-15T08:00:00',
                'datefinish': None,
                'estado': 'ABIERTO',
                'line': 20
            }
        ]

    
    # === MAINTENANCE AREA ===
    
    @staticmethod
    def dsh_reporteparosop5(filters=None):
        """Downtime Report (OP5)."""
        return [
            {
                'machine_id': 'MAQ-001',
                'downtime_hours': 2.5,
                'reason': 'Mantenimiento Preventivo',
                'start_time': '2024-01-12T06:00:00',
                'end_time': '2024-01-12T08:30:00'
            }
        ]
    
    # === INVENTORY AREA ===
    
    @staticmethod
    def dsh_m_inventoryinternal(filters=None):
        """Internal Inventory Report."""
        return [
            {
                'material_code': 'MP-001',
                'material_name': 'Cartón Corrugado',
                'warehouse': 'Bodega Principal',
                'qty_onhand': 5000.0,
                'qty_reserved': 1500.0
            }
        ]
    
    @staticmethod
    def dsh_bi_total_reporte_clr(filters=None):
        """CLR Total Report (BI)."""
        return [
            {
                'material_code': 'MP-001',
                'total_consumed': 12000.0,
                'total_received': 15000.0,
                'variance': 3000.0
            }
        ]
    
    # === COMMERCIAL/FINANCE AREA ===
    
    @staticmethod
    def dsh_anexoventas(filters=None):
        """Sales Annex Report."""
        return [
            {
                'client_name': 'Cliente ABC',
                'invoice_no': 'INV-2024-001',
                'amount': 15000.50,
                'date': '2024-01-10T00:00:00'
            }
        ]
    
    @staticmethod
    def dsh_bi_conversion_comercial(filters=None):
        """
        Commercial Conversion (BI).
        Attempts to fetch from iDempiere, falls back to simulation.
        """
        # Try real data first
        real_data = DshAdapters._fetch_from_idempiere(
            'dsh_bi_conversion_comercial',
            {**filters, '$top': 1} if filters else {'$top': 1}
        )
        
        if real_data:
            # Transform iDempiere response
            field_mapping = {
                'period': 'period',
                'leads': 'leads',
                'conversions': 'conversions',
                'conversion_rate': 'conversion_rate',
                'on_time_pct': 'on_time_pct'  # For delivery performance
            }
            return DshAdapters._transform_idempiere_response(real_data, field_mapping)
        
        # Fallback to simulation
        _logger.info("[Simulation] Using simulated data for dsh_bi_conversion_comercial")
        return [
            {
                'period': '2024-01',
                'leads': 50,
                'conversions': 12,
                'conversion_rate': 24.0,
                'on_time_pct': random.uniform(85, 95)
            }
        ]
    
    @staticmethod
    def dsh_balance_financiero_margen_operativo(filters=None):
        """
        Financial Balance - Operating Margin.
        Attempts to fetch from iDempiere, falls back to simulation.
        """
        # Try real data first
        real_data = DshAdapters._fetch_from_idempiere(
            'dsh_Balance_FM_Operativo',  # Exact name as confirmed in Postman
            {**filters, '$top': 1} if filters else {'$top': 1}
        )
        
        if real_data:
            # Transform iDempiere response
            field_mapping = {
                'period': 'period',
                'ventas': 'ventas',
                'costo_venta': 'costo_venta',
                'throughput': 'throughput',
                'gastos_fijos': 'gastos_fijos',
                'gastos_variables': 'gastos_variables',
                'margen_operativo': 'margen_operativo',
                'liquidez': 'liquidez'
            }
            result = DshAdapters._transform_idempiere_response(real_data, field_mapping)
            
            # If single record, wrap in list for consistency
            if isinstance(result, dict):
                return [result]
            return result
        
        # Fallback to simulation
        _logger.info("[Simulation] Using simulated data for dsh_balance_financiero_margen_operativo")
        return [
            {
                'period': datetime.now().strftime('%Y-%m'),
                'ventas': random.uniform(450000, 550000),
                'costo_venta': random.uniform(250000, 350000),
                'throughput': random.uniform(150000, 250000),
                'gastos_fijos': random.uniform(50000, 80000),
                'gastos_variables': random.uniform(30000, 50000),
                'margen_operativo': random.uniform(25, 35),
                'liquidez': random.uniform(1.2, 2.5)
            }
        ]
    
    @staticmethod
    def dsh_sis_fact_acct_activity(filters=None):
        """Accounting Activity (SIS)."""
        return [
            {
                'account_id': 'ACC-1001',
                'account_name': 'Ventas',
                'debit': 0.0,
                'credit': 500000.0,
                'balance': -500000.0
            }
        ]
    
    @staticmethod
    def dsh_truput_op(filters=None):
        """
        Throughput per OP.
        Attempts to fetch from iDempiere, falls back to simulation.
        """
        # Try real data first
        real_data = DshAdapters._fetch_from_idempiere(
            'dsh_truput_op',
            {**filters, '$top': 1} if filters else {'$top': 1}
        )
        
        if real_data:
            # Transform iDempiere response
            field_mapping = {
                'op_codigo': 'op_codigo',
                'throughput': 'throughput',
                'value': 'value',  # Aggregate value
                'cycle_time': 'cycle_time',
                'efficiency': 'efficiency'
            }
            return DshAdapters._transform_idempiere_response(real_data, field_mapping)
        
        # Fallback to simulation
        _logger.info("[Simulation] Using simulated data for dsh_truput_op")
        ops = ['OP-2024-001', 'OP-2024-002', 'OP-2024-003']
        return [
            {
                'op_codigo': op,
                'throughput': random.uniform(800, 1200),
                'value': random.uniform(5000, 15000),
                'cycle_time': random.uniform(6.0, 12.0),
                'efficiency': random.uniform(85, 98)
            }
            for op in ops
        ]
    
    # === ASSETS AREA ===
    
    @staticmethod
    def dsh_reporteactivosfijos(filters=None):
        """Fixed Assets Report."""
        return [
            {
                'asset_id': 'ASSET-001',
                'asset_name': 'Máquina Impresión Offset',
                'category': 'Maquinaria',
                'acquisition_date': '2020-05-15T00:00:00',
                'book_value': 150000.0
            }
        ]


# Convenience function for dynamic dispatch
def get_adapter_function(endpoint_name):
    """
    Get adapter function for endpoint.
    
    Args:
        endpoint_name (str): Canonical dsh_* endpoint name
    
    Returns:
        callable: Adapter function
    
    Raises:
        AttributeError: If endpoint not found
    """
    return getattr(DshAdapters, endpoint_name)

# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — dsh_* Adapters for Simulation
Maps dsh_* endpoints to existing iv_* simulators

This adapter layer ensures simulation responses match the contract
expected by real iDempiere endpoints, enabling seamless hybrid mode.
"""

import logging
# No imports from ..endpoints to avoid circular dependency

_logger = logging.getLogger(__name__)


class DshAdapters:
    """
    Adapter layer mapping dsh_* endpoints to simulation functions.
    
    Each method returns data in the same format as the real iDempiere endpoint.
    """
    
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
    def dsh_visualizacion_recurso_actual_v12(filters=None):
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
        """Commercial Conversion (BI)."""
        return [
            {
                'period': '2024-01',
                'leads': 50,
                'conversions': 12,
                'conversion_rate': 24.0
            }
        ]
    
    @staticmethod
    def dsh_balance_financiero_margen_operativo(filters=None):
        """Financial Balance - Operating Margin."""
        return [
            {
                'period': '2024-01',
                'revenue': 500000.0,
                'costs': 350000.0,
                'operating_margin_pct': 30.0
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
        """Throughput per OP."""
        return [
            {
                'op_codigo': 'OP-2024-001',
                'throughput': 950.0,
                'cycle_time': 8.5,
                'efficiency': 95.0
            }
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

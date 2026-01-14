# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Simulation DataSource Registry
Mirrors services/datasources/registry.py for simulation mode

Provides realistic fake data for all datasources when USE_SIMULATION=1
"""

import logging
import random
from datetime import datetime, timedelta

_logger = logging.getLogger(__name__)


def get_datasource_data(datasource_id, filters=None):
    """
    Get simulated data for datasource.
    
    Args:
        datasource_id (str): Datasource identifier
        filters (dict): Filter parameters (optional, used for dynamic generation)
    
    Returns:
        list: Simulated data records
    """
    # Map datasource_id to generator function
    generators = {
        # Inventory
        'inv.rotacion_inventario': generate_inventory_rotation,
        'inv.solicitudes_vs_liberacion': generate_solicitudes_liberacion,
        'inv.ordenes_en_cola': generate_ordenes_cola,
        
        # Finance
        'fin.ventas_anexo': generate_ventas_anexo,
        'fin.conversion_funnel': generate_conversion_funnel,
        'fin.margen_operativo': generate_margen_operativo,
        'fin.fact_acct_activity': generate_fact_acct,
        
        # Production
        'prod.avance_op': generate_avance_op,
        'prod.ordenes_produccion': generate_ordenes_produccion,
        'prod.op_cumplida': generate_op_cumplida,
        'prod.recurso_actual': generate_recurso_actual,
        'prod.paros_op': generate_paros_op,
        'prod.troqueles': generate_troqueles,
    }
    
    generator = generators.get(datasource_id)
    if not generator:
        _logger.warning(f"No simulation generator for datasource: {datasource_id}")
        return []
    
    return generator(filters or {})


# === SIMULATION GENERATORS ===

def generate_inventory_rotation(filters):
    """Generate simulated inventory rotation data."""
    materials = [
        ('MP-001', 'Cartón Corrugado', 'Bodega Principal'),
        ('MP-002', 'Tinta Negra', 'Bodega Principal'),
        ('MP-003', 'Adhesivo Industrial', 'Bodega Química'),
        ('MP-004', 'Film Plástico', 'Bodega Principal'),
        ('MP-005', 'Etiquetas', 'Bodega Suministros'),
    ]
    
    return [{
        'material_code': code,
        'material_name': name,
        'warehouse': warehouse,
        'qty_onhand': random.uniform(1000, 10000),
        'qty_reserved': random.uniform(100, 2000),
    } for code, name, warehouse in materials]


def generate_solicitudes_liberacion(filters):
    """Generate simulated requests vs release data."""
    materials = ['MP-001', 'MP-002', 'MP-003', 'MP-004', 'MP-005']
    
    return [{
        'material_code': code,
        'total_consumed': random.uniform(5000, 15000),
        'total_received': random.uniform(6000, 18000),
        'variance': random.uniform(-2000, 3000),
    } for code in materials]


def generate_ordenes_cola(filters):
    """Generate simulated orders in queue."""
    estados = ['Liberada', 'En Proceso', 'Pendiente']
    
    return [{
        'documentno': f'OP-2024-{str(i).zfill(3)}',
        'product_code': f'PROD-{random.randint(100, 999)}',
        'product_name': f'Producto {chr(65 + i % 26)}',
        'qty_ordenada': random.uniform(500, 2000),
        'estado_actual': random.choice(estados),
        'fecha_prometida': (datetime.now() + timedelta(days=random.randint(1, 30))).isoformat(),
    } for i in range(10)]


def generate_ventas_anexo(filters):
    """Generate simulated sales annex data."""
    clients = ['Cliente ABC', 'Cliente XYZ', 'Cliente DEF', 'Cliente GHI']
    
    return [{
        'client_name': random.choice(clients),
        'invoice_no': f'INV-2024-{str(i).zfill(4)}',
        'amount': random.uniform(5000, 50000),
        'date': (datetime.now() - timedelta(days=random.randint(1, 90))).isoformat(),
    } for i in range(15)]


def generate_conversion_funnel(filters):
    """Generate simulated conversion funnel data."""
    months = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06']
    
    return [{
        'period': month,
        'leads': random.randint(30, 100),
        'conversions': random.randint(5, 25),
        'conversion_rate': random.uniform(15, 35),
    } for month in months]


def generate_margen_operativo(filters):
    """Generate simulated operating margin data."""
    months = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06']
    
    return [{
        'period': month,
        'revenue': random.uniform(400000, 600000),
        'costs': random.uniform(250000, 400000),
        'operating_margin_pct': random.uniform(25, 40),
    } for month in months]


def generate_fact_acct(filters):
    """Generate simulated accounting activity data."""
    accounts = [
        ('ACC-1001', 'Ventas'),
        ('ACC-2001', 'Costo de Ventas'),
        ('ACC-3001', 'Gastos Operativos'),
        ('ACC-4001', 'Gastos Administrativos'),
    ]
    
    return [{
        'account_id': acc_id,
        'account_name': acc_name,
        'debit': random.uniform(0, 100000),
        'credit': random.uniform(0, 100000),
        'balance': random.uniform(-50000, 50000),
    } for acc_id, acc_name in accounts]


def generate_avance_op(filters):
    """Generate simulated production progress data."""
    return [{
        'op_codigo': f'OP-2024-{str(i).zfill(3)}',
        'progress_pct': random.uniform(20, 95),
        'qty_produced': random.uniform(100, 900),
        'qty_pending': random.uniform(50, 400),
    } for i in range(8)]


def generate_ordenes_produccion(filters):
    """Generate simulated production orders."""
    estados = ['Liberada', 'En Proceso', 'Finalizado']
    clientes = ['Cliente ABC', 'Cliente XYZ', 'Cliente DEF']
    
    return [{
        'documentno': f'OP-2024-{str(i).zfill(3)}',
        'product_code': f'PROD-{random.randint(100, 999)}',
        'product_name': f'Producto {chr(65 + i % 26)}',
        'qty_ordenada': random.uniform(500, 2000),
        'qty_entregada': random.uniform(0, 1900),
        'qty_scrap': random.uniform(0, 100),
        'estado_actual': random.choice(estados),
        'fecha_prometida': (datetime.now() + timedelta(days=random.randint(-10, 30))).isoformat(),
        'cliente': random.choice(clientes),
    } for i in range(12)]


def generate_op_cumplida(filters):
    """Generate simulated completed orders."""
    clientes = ['Cliente ABC', 'Cliente XYZ', 'Cliente DEF']
    
    return [{
        'documentno': f'OP-2024-{str(i).zfill(3)}',
        'qty_entregada': random.uniform(900, 1900),
        'qty_scrap': random.uniform(10, 100),
        'fecha_terminada': (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
        'cliente': random.choice(clientes),
    } for i in range(8)]


def generate_recurso_actual(filters):
    """Generate simulated resource status."""
    recursos = [
        'Máquina Impresión 01',
        'Máquina Corte 02',
        'Máquina Ensamble 03',
        'Máquina Empaque 04',
    ]
    estados = ['Operando', 'Mantenimiento', 'Parado', 'Preparación']
    
    return [{
        'resource_name': recurso,
        'status': random.choice(estados),
        'oee': random.uniform(65, 92),
        'availability': random.uniform(80, 98),
        'current_op': f'OP-2024-{random.randint(1, 50):03d}' if random.random() > 0.3 else None,
    } for recurso in recursos]


def generate_paros_op(filters):
    """Generate simulated downtime data."""
    machines = ['MAQ-001', 'MAQ-002', 'MAQ-003']
    reasons = ['Mantenimiento Preventivo', 'Falla Mecánica', 'Cambio de Herramienta', 'Falta de Material']
    
    return [{
        'machine_id': random.choice(machines),
        'downtime_hours': random.uniform(0.5, 4.0),
        'reason': random.choice(reasons),
        'start_time': (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
        'end_time': (datetime.now() - timedelta(hours=random.randint(0, 24))).isoformat(),
    } for _ in range(6)]


def generate_troqueles(filters):
    """Generate simulated tooling data."""
    troqueles = [
        ('TRQ-001', 'Troquel Caja Estándar'),
        ('TRQ-002', 'Troquel Caja Grande'),
        ('TRQ-003', 'Troquel Etiqueta'),
        ('TRQ-004', 'Troquel Especial'),
    ]
    estados = ['Activo', 'Mantenimiento', 'Reparación']
    
    return [{
        'troquel_id': trq_id,
        'troquel_name': trq_name,
        'status': random.choice(estados),
        'last_maintenance': (datetime.now() - timedelta(days=random.randint(1, 90))).isoformat(),
    } for trq_id, trq_name in troqueles]

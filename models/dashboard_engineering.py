# -*- coding: utf-8 -*-
from odoo import models, api, fields
from datetime import datetime, timedelta
import logging

_logger = logging.getLogger(__name__)

class DashboardEngineering(models.AbstractModel):
    _name = 'dashboard.engineering'
    _description = 'Lógica de Datos para el Dashboard de Ingeniería'

    # ======================================================================
    # FUNCIÓN HELPER PARA CONSTRUIR EL DOMINIO COMPLETO
    # ======================================================================
    def _get_full_domain(self, **kwargs):
        """
        Construye un dominio ORM basado en todos los filtros del frontend.
        """
        domain = []
        
        # Filtro de Fecha (basado en fecha prometida)
        date_from = kwargs.get('date_from')
        date_to = kwargs.get('date_to')
        if date_from:
            domain.append(('fecha_prometida', '>=', date_from))
        if date_to:
            date_end = fields.Date.from_string(date_to) + timedelta(days=1)
            domain.append(('fecha_prometida', '<', fields.Date.to_string(date_end)))

        # Filtro de Cliente
        cliente = kwargs.get('cliente')
        if cliente:
            domain.append(('cliente', 'ilike', cliente))

        # Filtro de Producto
        producto = kwargs.get('producto')
        if producto:
            domain.extend(['|', ('product_code', 'ilike', producto),
                               ('product_name', 'ilike', producto)])
            
        return domain

    # ======================================================================
    # HELPER PARA CÁLCULO DE SLA (Usado por KPIs y Gráficos)
    # ======================================================================
    def _calculate_sla(self, ops_recordset):
        """
        Calcula el SLA para un conjunto de OPs dadas.
        Devuelve: (porcentaje_sla, total_finalizadas)
        """
        # Filtramos solo las finalizadas del grupo
        finished_ops = ops_recordset.filtered(lambda o: o.estado_actual == 'Finalizado')
        total_finished = len(finished_ops)
        
        on_time_ops = finished_ops.filtered(lambda op: 
            op.fecha_terminada and op.fecha_prometida and 
            op.fecha_terminada <= op.fecha_prometida
        )
        
        on_time_count = len(on_time_ops)
        sla_percent = (on_time_count / total_finished * 100) if total_finished > 0 else 0
        
        return (round(sla_percent, 1), total_finished)

    # ======================================================================
    # HELPER PARA ALERTAS CRÍTICAS (APLICA FILTRO REAL)
    # ======================================================================
    @api.model
    def get_critical_alerts_data(self, **kwargs):
        """
        Calcula datos de SLA filtrados por el rango de fechas prometidas.
        """
        domain = self._get_full_domain(**kwargs)
        Production = self.env['sismode.production.overview']
        
        ops_in_range = Production.search(domain)
        
        sla_percent, total_finished = self._calculate_sla(ops_in_range)
        
        return {
            'sla_percent': sla_percent, 
            'total_finished': total_finished,
        }

    # ======================================================================
    # KPIS PRINCIPALES (DINÁMICOS)
    # ======================================================================
    @api.model
    def get_kpis_desarrollo_ingenieria(self, **kwargs):
        """
        Calcula los KPIs principales.
        KPI 1 y 2: Reales (SLA).
        KPI 3: DEMO DATA (Pendiente de integración).
        """
        
        alert_data = self.get_critical_alerts_data(**kwargs)
        
        kpi_1 = alert_data['sla_percent']
        kpi_2 = alert_data['sla_percent']
        kpi_3 = "57" # [DEMO] Valor simulado para Base Comercial
        
        return {
            'kpi_1': kpi_1,
            'kpi_2': kpi_2,
            'kpi_3': kpi_3,
            'alerta_sla_pct': alert_data['sla_percent'], 
        }

    # ======================================================================
    # GRÁFICOS DE BARRAS DE RENDIMIENTO (DINÁMICOS)
    # ======================================================================
    @api.model
    def get_performance_chart_data(self, chart_type, **kwargs):
        """
        Calcula datos para gráficos de barras.
        NOTA: La distribución en grupos es una SIMULACIÓN basada en datos reales para demostración.
        """
        domain = self._get_full_domain(**kwargs)
        Production = self.env['sismode.production.overview']
        all_ops = Production.search(domain)
        
        labels = []
        values = []
        target = 98 
        total_ops = len(all_ops)

        # Lógica de distribución simulada para visualizar barras
        if total_ops < 4 and total_ops > 0:
            sla, count = self._calculate_sla(all_ops)
            labels = ['Grupo 1', 'Grupo 2', 'Grupo 3', 'Grupo 4']
            values = [sla, 0, 0, 0] 
        elif total_ops >= 4:
            chunk_size = total_ops // 4
            ops_group_1 = all_ops[0:chunk_size]
            ops_group_2 = all_ops[chunk_size:chunk_size*2]
            ops_group_3 = all_ops[chunk_size*2:chunk_size*3]
            ops_group_4 = all_ops[chunk_size*3:] 
            
            sla_1, count_1 = self._calculate_sla(ops_group_1)
            sla_2, count_2 = self._calculate_sla(ops_group_2)
            sla_3, count_3 = self._calculate_sla(ops_group_3)
            sla_4, count_4 = self._calculate_sla(ops_group_4)
            values = [sla_1, sla_2, sla_3, sla_4]
        else:
            values = [0, 0, 0, 0]

        if chart_type == 'impresion':
            labels = ['Sem. 2', 'Sem. 4', 'Sem. 6', 'Sem. 8']
        elif chart_type == 'troquelado':
            labels = ['Día 1-3', 'Día 7-9', 'Día 13-15', 'Día 19-21']
        else: # acabados
            labels = ['Día 1-5', 'Día 11-15', 'Día 21-25', 'Día 31-35']
            
        return {
            'labels': labels,
            'values': values,
            'target': target,
        }

    # ======================================================================
    # GRÁFICO PIE/DONUT (DINÁMICO)
    # ======================================================================
    @api.model
    def get_deviation_pie_chart_data(self, **kwargs):
        """
        Calcula los datos para el gráfico de pastel/donut de Desviación.
        Datos REALES basados en estado y fechas.
        """
        domain = self._get_full_domain(**kwargs)
        Production = self.env['sismode.production.overview']
        all_ops = Production.search(domain)

        # 1. 'Rechazado' (Rojo)
        data_rechazado = len(all_ops.filtered(lambda o: o.qty_scrap > 0))
        
        ops_sin_scrap = all_ops.filtered(lambda o: o.qty_scrap == 0)

        # 2. 'Con OP' (Negro)
        data_proceso = len(ops_sin_scrap.filtered(lambda o: o.estado_actual == 'En Proceso'))
        
        # 3. 'Sin OP' (Azul)
        data_liberada = len(ops_sin_scrap.filtered(lambda o: o.estado_actual == 'Liberada'))
        
        # 4. OPs 'Finalizado'
        ops_finalizadas = ops_sin_scrap.filtered(lambda o: o.estado_actual == 'Finalizado')

        # 5. 'Dentro ±5%' (Verde)
        data_atiempo = len(ops_finalizadas.filtered(lambda o: 
            o.fecha_terminada and o.fecha_prometida and 
            o.fecha_terminada <= o.fecha_prometida
        ))
        
        # 6. 'Fuera ±5%' (Amarillo)
        data_tarde = len(ops_finalizadas) - data_atiempo

        labels = ['Dentro ±5%', 'Fuera ±5%', 'Con OP', 'Sin OP', 'Rechazado']
        data = [data_atiempo, data_tarde, data_proceso, data_liberada, data_rechazado]
        colors = ['#62A253', '#FFF600', '#1E2128', '#6096BB', '#FF0000']
        
        return { 
            'labels': labels, 
            'data': data, 
            'colors': colors 
        }

    # ======================================================================
    # GRÁFICOS RESTANTES (SIMULADOS / DEMO)
    # ======================================================================
    @api.model
    def get_inconsistency_matrix_data(self, **kwargs):
        """
        [DEMO] Datos simulados para la matriz de inconsistencias.
        Pendiente de definir fuente de datos real.
        """
        column_labels = [
            'Diseño', 'Ing. Producto', 'Planificación', 'Alistamiento', 'Producción (Flex.)'
        ]
        
        matrix_data = {
            'Peso': {
                'values': [21.9, 6.7, 25.9, 99.2, 79.1], 
                'colors': ['success', 'success', 'success', 'danger', 'danger']
            },
            'Calidad': {
                'values': [10.8, 56.0, 12.8, 9.3, 70.4], 
                'colors': ['success', 'warning', 'success', 'success', 'danger']
            },
            'Etiquetado': {
                'values': [8.6, 54.8, 58.3, 99.2, 97.0], 
                'colors': ['success', 'warning', 'warning', 'danger', 'danger']
            },
            'Ingredientes': {
                'values': [57.0, 79.6, 77.2, 82.7, 55.0], 
                'colors': ['warning', 'danger', 'danger', 'danger', 'warning']
            },
        }

        return {
            'columns': column_labels,
            'rows': matrix_data,
        }

    @api.model
    def get_forecast_desarrollo_ingenieria(self, **kwargs):
        """
        [DEMO] Datos simulados para pronóstico.
        """
        return {
            'labels': ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'],
            'values': [65, 59, 80, 81, 56, 55],
        }

    @api.model
    def get_stock_chart_data(self, **kwargs):
        """
        Obtiene datos de stock desde la vista ia_stock_summary de iDempiere.
        """
        Production = self.env['sismode.production.overview']
        # No necesitamos filtros de fecha para stock actual, pero podríamos filtrar por almacén si kwargs lo tiene
        records = Production.fetch_idempiere_data('ia_stock_summary')
        
        labels = []
        datasets = []
        
        if records:
            # Agrupar por Almacén
            warehouses = {}
            all_labels = set()
            
            # Procesar registros
            # Estructura esperada: {'material': '...', 'almacen': '...', 'qty_disponible': 123, 'unidad': '...'}
            for r in records:
                mat = r.get('material')
                wh = r.get('almacen')
                qty = r.get('qty_disponible') or 0
                
                if mat not in all_labels:
                    all_labels.add(mat)
                
                if wh not in warehouses:
                    warehouses[wh] = {}
                
                warehouses[wh][mat] = qty
            
            labels = sorted(list(all_labels))
            
            # Colores dinámicos
            colors = ['#659295', '#3A2957', '#79A581', '#E0E0E0', '#FF0000']
            color_idx = 0
            
            for wh, data in warehouses.items():
                dataset_data = []
                for label in labels:
                    dataset_data.append(data.get(label, 0))
                
                datasets.append({
                    'label': wh,
                    'data': dataset_data,
                    'backgroundColor': colors[color_idx % len(colors)]
                })
                color_idx += 1
        else:
            # Fallback vacío
            labels = []
            datasets = []

        return {
            'labels': labels,
            'datasets': datasets
        }

    @api.model
    def get_sales_order_value_data(self, **kwargs):
        """
        Obtiene flujo de ventas desde ia_sales_flow.
        """
        Production = self.env['sismode.production.overview']
        
        # Filtros de fecha
        params = {}
        date_from = kwargs.get('date_from')
        if date_from:
             params['$filter'] = f"fecha ge '{date_from}'"
        
        records = Production.fetch_idempiere_data('ia_sales_flow', params)
        
        labels = []
        data = []
        
        if records:
            # Ordenar por fecha
            records.sort(key=lambda x: x.get('fecha', ''))
            
            for r in records:
                labels.append(r.get('fecha'))
                data.append(r.get('ventas'))
        
        return {
            'labels': labels,
            'data': data,
            'label': 'Ventas ($)',
            'borderColor': '#171A1F',
        }
    
    @api.model
    def get_gauge_chart_data(self, **kwargs):
        """
        Obtiene eficiencia de producción desde ia_kpi_produccion (último día disponible).
        """
        Production = self.env['sismode.production.overview']
        
        # Queremos el último dato disponible
        params = {
            '$orderby': 'fecha desc',
            '$limit': 1
        }
        
        records = Production.fetch_idempiere_data('ia_kpi_produccion', params)
        
        value = 0
        if records and len(records) > 0:
            # eficiencia_pct viene de la vista
            value = records[0].get('eficiencia_pct', 0)
        
        color = '#FF0000'
        if value >= 90:
            color = '#62A253' # Verde
        elif value >= 70:
            color = '#FFF600' # Amarillo
            
        return {
            'value': value,
            'color': color,
        }

    # ======================================================================
    # NUEVOS INDICADORES (FASE 2)
    # ======================================================================

    @api.model
    def get_lead_time_stats(self, **kwargs):
        """
        Obtiene estadísticas globales de Lead Time (Promedio, P50, P90).
        Vista: ia_prod_leadtime_stats
        """
        Production = self.env['sismode.production.overview']
        records = Production.fetch_idempiere_data('ia_prod_leadtime_stats')
        
        if records and len(records) > 0:
            r = records[0]
            return {
                'avg_hours': r.get('avg_hours', 0),
                'p90_hours': r.get('p90_hours', 0),
                'count_ops': r.get('count_ops', 0)
            }
        return {'avg_hours': 0, 'p90_hours': 0, 'count_ops': 0}

    @api.model
    def get_lead_time_trend(self, **kwargs):
        """
        Obtiene tendencia de Lead Time por OP (para gráfico de línea).
        Vista: ia_prod_leadtime
        """
        Production = self.env['sismode.production.overview']
        
        # Filtros de fecha
        params = {'$orderby': 'fecha_terminada asc'}
        date_from = kwargs.get('date_from')
        if date_from:
             params['$filter'] = f"fecha_terminada ge '{date_from}'"

        records = Production.fetch_idempiere_data('ia_prod_leadtime', params)
        
        labels = []
        data = []
        
        if records:
            for r in records:
                # Usamos documentno como label X o fecha_terminada
                # Para tendencia mejor fecha
                fecha = r.get('fecha_terminada')
                if fecha:
                    labels.append(fecha[:10]) # YYYY-MM-DD
                    data.append(r.get('leadtime_hours', 0))
        
        return {
            'labels': labels,
            'data': data,
            'label': 'Lead Time (Horas)',
        }

    @api.model
    def get_overdue_ops(self, **kwargs):
        """
        Obtiene OPs vencidas.
        Vista: ia_ops_overdue
        """
        Production = self.env['sismode.production.overview']
        records = Production.fetch_idempiere_data('ia_ops_overdue', {'$orderby': 'overdue_hours desc'})
        
        processed_records = []
        if records:
            for r in records:
                processed_records.append({
                    'documentno': r.get('documentno'),
                    'fecha_prometida': r.get('fecha_prometida'),
                    'overdue_hours': r.get('overdue_hours'),
                    'estado_actual': r.get('estado_actual')
                })
        
        return processed_records

    @api.model
    def get_rejection_reasons(self, **kwargs):
        """
        Obtiene causas de rechazo (Pareto).
        Vista: ia_scrap_details
        """
        Production = self.env['sismode.production.overview']
        records = Production.fetch_idempiere_data('ia_scrap_details')
        
        labels = []
        data = []
        
        if records:
            reasons = {}
            for r in records:
                reason = r.get('reason') or 'Sin Razón'
                qty = r.get('qty_scrap', 0)
                reasons[reason] = reasons.get(reason, 0) + qty
            
            # Ordenar por mayor scrap
            sorted_reasons = sorted(reasons.items(), key=lambda x: x[1], reverse=True)
            
            # Top 10
            for reason, qty in sorted_reasons[:10]:
                labels.append(reason)
                data.append(qty)
                
        return {
            'labels': labels,
            'data': data,
            'label': 'Cantidad Scrap',
        }

    @api.model
    def get_scrap_by_product(self, **kwargs):
        """
        Obtiene scrap por producto.
        Vista: ia_scrap_details
        """
        Production = self.env['sismode.production.overview']
        records = Production.fetch_idempiere_data('ia_scrap_details')
        
        labels = []
        data = []
        
        if records:
            products = {}
            for r in records:
                prod = r.get('product_name') or r.get('product_code') or 'Desconocido'
                qty = r.get('qty_scrap', 0)
                products[prod] = products.get(prod, 0) + qty
            
            sorted_prods = sorted(products.items(), key=lambda x: x[1], reverse=True)
            
            for prod, qty in sorted_prods[:10]:
                labels.append(prod)
                data.append(qty)
                
        return {
            'labels': labels,
            'data': data,
            'label': 'Scrap por Producto',
        }

    @api.model
    def get_efficiency_trend(self, **kwargs):
        """
        Obtiene tendencia de eficiencia diaria.
        Vista: ia_kpi_produccion
        """
        Production = self.env['sismode.production.overview']
        
        params = {'$orderby': 'fecha asc'}
        date_from = kwargs.get('date_from')
        if date_from:
             params['$filter'] = f"fecha ge '{date_from}'"
             
        records = Production.fetch_idempiere_data('ia_kpi_produccion', params)
        
        labels = []
        data = []
        
        if records:
            for r in records:
                fecha = r.get('fecha')
                if fecha:
                    labels.append(fecha[:10])
                    data.append(r.get('eficiencia_pct', 0))
                    
        return {
            'labels': labels,
            'data': data,
            'label': 'Eficiencia (%)',
        }

    @api.model
    def get_resource_hours(self, **kwargs):
        """
        Obtiene horas por recurso.
        Vista: ia_resource_times
        """
        Production = self.env['sismode.production.overview']
        
        # No hay filtro de fecha directo en la vista, pero podríamos filtrar por OP si tuviéramos el dato
        # Por ahora traemos todo y limitamos
        records = Production.fetch_idempiere_data('ia_resource_times', {'$limit': 20})
        
        labels = []
        data = []
        
        if records:
            # Agrupar por recurso si vienen múltiples entradas
            resources = {}
            for r in records:
                res = r.get('recurso') or 'Desconocido'
                horas = r.get('horas', 0)
                resources[res] = resources.get(res, 0) + horas
            
            sorted_res = sorted(resources.items(), key=lambda x: x[1], reverse=True)
            
            for res, horas in sorted_res[:10]:
                labels.append(res)
                data.append(horas)
                
        return {
            'labels': labels,
            'data': data,
            'label': 'Horas por Recurso',
        }

    @api.model
    def get_last_receipts(self, **kwargs):
        """
        Obtiene últimos ingresos de MP.
        Vista: ia_rm_last_receipts
        """
        Production = self.env['sismode.production.overview']
        records = Production.fetch_idempiere_data('ia_rm_last_receipts', {'$limit': 10})
        
        processed = []
        if records:
            for r in records:
                processed.append({
                    'fecha_ingreso': r.get('fecha_ingreso'),
                    'material': r.get('material'),
                    'qty': r.get('qty'),
                    'almacen': r.get('almacen')
                })
        return processed
# -*- coding: utf-8 -*-

from datetime import datetime, timedelta
from ..core.utils import SimulationCore

class CISimulator:
    """
    Simulator for Continuous Improvement (Mejora Continua) endpoints.
    """

    @staticmethod
    def iv_ci_oee_daily(days=30):
        """
        Simulate OEE Daily Trend.
        Returns: list of {date, oee_value, target}
        """
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # OEE usually fluctuates between 75% and 95%
        series = SimulationCore.generate_time_series(
            start_date, days, base_value=85, trend=0.1, seasonality=2, noise_level=3
        )
        
        # Add target
        for item in series:
            item['target'] = 90.0
            item['value'] = min(100, max(0, item['value'])) # Clamp
            
        return series

    @staticmethod
    def iv_ci_nc_list(limit=10):
        """
        Simulate Non-Conformities List (Seguimiento de NCs).
        Returns: list of {id, name, process, client, area, status, savings}
        """
        processes = ['Operaciones', 'Manufactura', 'Ventas', 'Finanzas', 'Servicios', 'RRHH', 'Logística']
        clients = ['Ana Torres', 'Carlos Ruiz', 'Elena Garcia', 'David Gómez', 'Isabel Castro', 'Pablo Sanz']
        statuses = [
            {'label': 'En Progreso', 'class': 'in-progress'},
            {'label': 'Completado', 'class': 'completed'},
            {'label': 'En Pausa', 'class': 'paused'},
            {'label': 'Retrasado', 'class': 'delayed'}
        ]
        
        data = []
        for i in range(limit):
            status = SimulationCore.get_random_choice(statuses)
            savings = SimulationCore.get_random_int(1000, 50000)
            
            data.append({
                'id': i + 1,
                'name': f"NC-{2025000+i}: {SimulationCore.get_random_choice(['Optimización', 'Reducción', 'Mejora', 'Automatización'])} de {SimulationCore.get_random_choice(processes)}",
                'process': SimulationCore.get_random_choice(processes),
                'client': SimulationCore.get_random_choice(clients),
                'area': SimulationCore.get_random_choice(processes),
                'status': status['label'],
                'status_class': status['class'],
                'savings': f"${savings:,.0f}"
            })
            
        return data

    @staticmethod
    def iv_ci_kpis():
        """
        Simulate Main KPIs for CI Dashboard.
        """
        return {
            'proyectos_activos': {
                'value': SimulationCore.get_random_int(100, 150),
                'trend': SimulationCore.get_random_float(-5, 10, 1)
            },
            'cumplimiento_tiempo': {
                'value': SimulationCore.get_random_int(80, 98),
                'trend': SimulationCore.get_random_float(-2, 5, 1)
            },
            'ahorros_estimados': {
                'value': f"${SimulationCore.get_random_int(400, 600)},000",
                'trend': SimulationCore.get_random_float(5, 20, 1)
            },
            'acciones_cerradas': {
                'value': SimulationCore.get_random_int(85, 99),
                'trend': SimulationCore.get_random_float(-1, 4, 1)
            }
        }

    @staticmethod
    def pareto_defects():
        """
        Simulate Pareto Defects Data.
        Returns: {labels, data, lineData}
        """
        defects = [
            {'label': 'Dimensión Incorrecta', 'value': SimulationCore.get_random_int(120, 150)},
            {'label': 'Defecto Superficial', 'value': SimulationCore.get_random_int(80, 100)},
            {'label': 'Material Dañado', 'value': SimulationCore.get_random_int(40, 60)},
            {'label': 'Color Incorrecto', 'value': SimulationCore.get_random_int(20, 30)},
            {'label': 'Etiquetado Erróneo', 'value': SimulationCore.get_random_int(10, 15)},
            {'label': 'Otros', 'value': SimulationCore.get_random_int(5, 10)}
        ]

        # Calculate cumulative percentage
        total = sum(d['value'] for d in defects)
        cumulative = 0
        line_data = []
        for d in defects:
            cumulative += d['value']
            line_data.append(round((cumulative / total) * 100))

        return {
            'labels': [d['label'] for d in defects],
            'data': [d['value'] for d in defects],
            'lineData': line_data
        }

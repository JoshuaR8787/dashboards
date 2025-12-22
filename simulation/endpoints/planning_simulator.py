from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class PlanningSimulator:
    """
    Generates simulated data for the Planning (Planeación) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Planning dashboard.
        Endpoints: iv_pl_kpis
        """
        return {
            "kpi_cumplimiento_plan": {
                "value": random.randint(85, 98),
                "trend": "up",
                "percentage": random.randint(2, 8),
                "unit": "%"
            },
            "kpi_ordenes_programadas": {
                "value": random.randint(120, 180),
                "trend": random.choice(["up", "neutral"]),
                "percentage": random.randint(5, 12)
            },
            "kpi_eficiencia_planificacion": {
                "value": random.randint(88, 95),
                "trend": "up",
                "percentage": random.randint(3, 7),
                "unit": "%"
            }
        }

    @staticmethod
    def get_production_schedule():
        """
        Generates weekly production schedule data.
        Endpoints: iv_pl_schedule
        """
        days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
        return {
            "labels": days,
            "datasets": [
                {
                    "label": "Programado",
                    "data": [random.randint(80, 120) for _ in days],
                    "color": "#0d6efd"
                },
                {
                    "label": "Ejecutado",
                    "data": [random.randint(75, 115) for _ in days],
                    "color": "#198754"
                }
            ]
        }

    @staticmethod
    def get_resource_allocation():
        """
        Generates resource allocation by department.
        Endpoints: iv_pl_resources
        """
        departments = ["Corte", "Confección", "Acabados", "Empaque"]
        return {
            "labels": departments,
            "datasets": [{
                "label": "Utilización (%)",
                "data": [random.randint(70, 95) for _ in departments],
                "color": "#ffc107"
            }]
        }

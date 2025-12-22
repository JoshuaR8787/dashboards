from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class MaintenanceSimulator:
    """
    Generates simulated data for the Maintenance (Mantenimiento) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Maintenance dashboard.
        Endpoints: iv_mt_kpis
        """
        return {
            "kpi_disponibilidad_equipos": {
                "value": random.randint(92, 98),
                "trend": "up",
                "percentage": random.randint(2, 5),
                "unit": "%"
            },
            "kpi_mtbf": {
                "value": random.randint(120, 180),
                "trend": "up",
                "percentage": random.randint(5, 10),
                "unit": "hrs"
            },
            "kpi_cumplimiento_plan": {
                "value": random.randint(88, 96),
                "trend": random.choice(["up", "neutral"]),
                "percentage": random.randint(3, 8),
                "unit": "%"
            }
        }

    @staticmethod
    def get_equipment_status():
        """
        Generates equipment status distribution.
        Endpoints: iv_mt_equipment
        """
        return {
            "labels": ["Operativo", "Mantenimiento", "Averiado", "En Espera"],
            "data": [
                random.randint(70, 85),  # Operativo
                random.randint(8, 15),   # Mantenimiento
                random.randint(2, 5),    # Averiado
                random.randint(3, 8)     # En Espera
            ],
            "colors": ["#198754", "#ffc107", "#dc3545", "#6c757d"]
        }

    @staticmethod
    def get_work_orders():
        """
        Generates work orders trend data.
        Endpoints: iv_mt_work_orders
        """
        weeks = ["Sem 1", "Sem 2", "Sem 3", "Sem 4"]
        return {
            "labels": weeks,
            "datasets": [
                {
                    "label": "Preventivo",
                    "data": [random.randint(15, 25) for _ in weeks],
                    "color": "#0d6efd"
                },
                {
                    "label": "Correctivo",
                    "data": [random.randint(5, 12) for _ in weeks],
                    "color": "#dc3545"
                }
            ]
        }

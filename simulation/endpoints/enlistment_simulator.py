from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class EnlistmentSimulator:
    """
    Generates simulated data for the Enlistment (Alistamiento) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Enlistment dashboard.
        Endpoints: iv_en_kpis
        """
        return {
            "kpi_tiempo_alistamiento": {
                "value": f"{random.randint(15, 30)} min",
                "trend": "down",  # Lower is better
                "percentage": random.randint(5, 12)
            },
            "kpi_eficiencia_alistamiento": {
                "value": random.randint(88, 96),
                "trend": "up",
                "percentage": random.randint(3, 8),
                "unit": "%"
            },
            "kpi_ordenes_listas": {
                "value": random.randint(45, 65),
                "trend": random.choice(["up", "neutral"]),
                "percentage": random.randint(2, 10)
            }
        }

    @staticmethod
    def get_preparation_time():
        """
        Generates preparation time trend data.
        Endpoints: iv_en_prep_time
        """
        days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
        return {
            "labels": days,
            "datasets": [{
                "label": "Tiempo Promedio (min)",
                "data": [random.randint(18, 28) for _ in days],
                "color": "#0d6efd"
            }]
        }

    @staticmethod
    def get_material_readiness():
        """
        Generates material readiness status.
        Endpoints: iv_en_materials
        """
        return {
            "labels": ["Completo", "Parcial", "Pendiente"],
            "data": [
                random.randint(60, 75),  # Completo
                random.randint(15, 25),  # Parcial
                random.randint(5, 15)    # Pendiente
            ],
            "colors": ["#198754", "#ffc107", "#dc3545"]
        }

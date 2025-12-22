from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class DesignSimulator:
    """
    Generates simulated data for the Design (Diseño) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Design dashboard.
        Endpoints: iv_ds_kpis
        """
        return {
            "kpi_proyectos_activos": {
                "value": random.randint(10, 25),
                "trend": random.choice(["up", "down", "neutral"]),
                "percentage": random.randint(1, 15)
            },
            "kpi_tiempo_promedio": {
                "value": f"{random.randint(2, 5)} días",
                "trend": "down", # Desirable to be down
                "percentage": random.randint(5, 10)
            },
            "kpi_diseños_completados": {
                "value": random.randint(40, 60),
                "trend": "up",
                "percentage": random.randint(8, 12)
            }
        }

    @staticmethod
    def get_project_status():
        """
        Generates project status distribution.
        Endpoints: iv_ds_project_status
        """
        return {
            "labels": ["En Proceso", "Revisión", "Aprobado", "En Espera"],
            "data": [
                random.randint(10, 20), # En Proceso
                random.randint(5, 10),  # Revisión
                random.randint(15, 30), # Aprobado
                random.randint(2, 5)    # En Espera
            ],
            "colors": ["#0d6efd", "#ffc107", "#198754", "#6c757d"]
        }

    @staticmethod
    def get_workload():
        """
        Generates workload data per designer.
        Endpoints: iv_ds_workload
        """
        designers = ["Ana", "Carlos", "Luis", "Maria", "Sofia"]
        return {
            "labels": designers,
            "datasets": [{
                "label": "Proyectos Asignados",
                "data": [random.randint(3, 8) for _ in designers],
                "color": "#0dcaf0"
            }]
        }

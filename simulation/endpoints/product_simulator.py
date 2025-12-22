from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class ProductSimulator:
    """
    Generates simulated data for the Product (Producto) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Product dashboard.
        Endpoints: iv_pr_kpis
        """
        return {
            "kpi_calidad_producto": {
                "value": random.randint(96, 99),
                "trend": "up",
                "percentage": random.randint(1, 3),
                "unit": "%"
            },
            "kpi_tasa_defectos": {
                "value": round(random.uniform(0.5, 2.0), 2),
                "trend": "down",  # Lower is better
                "percentage": random.randint(10, 20),
                "unit": "%"
            },
            "kpi_produccion_diaria": {
                "value": random.randint(800, 1200),
                "trend": random.choice(["up", "neutral"]),
                "percentage": random.randint(5, 12),
                "unit": "unidades"
            }
        }

    @staticmethod
    def get_quality_trend():
        """
        Generates quality trend data over time.
        Endpoints: iv_pr_quality
        """
        days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
        return {
            "labels": days,
            "datasets": [{
                "label": "Calidad (%)",
                "data": [random.randint(95, 99) for _ in days],
                "color": "#198754"
            }]
        }

    @staticmethod
    def get_defect_distribution():
        """
        Generates defect type distribution.
        Endpoints: iv_pr_defects
        """
        return {
            "labels": ["Costura", "Tela", "Acabado", "Otros"],
            "data": [
                random.randint(30, 45),  # Costura
                random.randint(25, 35),  # Tela
                random.randint(15, 25),  # Acabado
                random.randint(5, 15)    # Otros
            ],
            "colors": ["#dc3545", "#ffc107", "#0dcaf0", "#6c757d"]
        }

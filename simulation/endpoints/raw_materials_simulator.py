from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class RawMaterialsSimulator:
    """
    Generates simulated data for the Raw Materials (Materia Prima) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Raw Materials dashboard.
        Endpoints: iv_rm_kpis
        """
        return {
            "kpi_stock_disponible": {
                "value": random.randint(15000, 25000),
                "trend": random.choice(["up", "neutral"]),
                "percentage": random.randint(3, 10),
                "unit": "kg"
            },
            "kpi_rotacion_inventario": {
                "value": random.randint(8, 15),
                "trend": "up",
                "percentage": random.randint(5, 12),
                "unit": "días"
            },
            "kpi_entregas_tiempo": {
                "value": random.randint(92, 98),
                "trend": "up",
                "percentage": random.randint(2, 6),
                "unit": "%"
            }
        }

    @staticmethod
    def get_inventory_levels():
        """
        Generates inventory level data by material type.
        Endpoints: iv_rm_inventory
        """
        materials = ["Tela", "Hilo", "Botones", "Cremalleras", "Etiquetas"]
        return {
            "labels": materials,
            "datasets": [
                {
                    "label": "Stock Actual",
                    "data": [random.randint(3000, 6000) for _ in materials],
                    "color": "#0d6efd"
                },
                {
                    "label": "Stock Mínimo",
                    "data": [random.randint(2000, 3000) for _ in materials],
                    "color": "#dc3545"
                }
            ]
        }

    @staticmethod
    def get_supplier_performance():
        """
        Generates supplier performance metrics.
        Endpoints: iv_rm_suppliers
        """
        return {
            "labels": ["A Tiempo", "Con Retraso", "Adelantado"],
            "data": [
                random.randint(75, 85),  # A Tiempo
                random.randint(10, 20),  # Con Retraso
                random.randint(2, 8)      # Adelantado
            ],
            "colors": ["#198754", "#ffc107", "#0dcaf0"]
        }

from ..core.utils import SimulationCore
import random
from datetime import datetime, timedelta

class PurchasingSimulator:
    """
    Generates simulated data for the Purchasing (Compras) Dashboard.
    """

    @staticmethod
    def get_kpis():
        """
        Generates KPIs for the Purchasing dashboard.
        Endpoints: iv_pu_kpis
        """
        return {
            "kpi_ordenes_pendientes": {
                "value": random.randint(15, 35),
                "trend": random.choice(["down", "neutral"]),
                "percentage": random.randint(5, 15)
            },
            "kpi_ahorro_negociacion": {
                "value": random.randint(8, 15),
                "trend": "up",
                "percentage": random.randint(10, 20),
                "unit": "%"
            },
            "kpi_tiempo_entrega": {
                "value": random.randint(5, 10),
                "trend": "down",  # Lower is better
                "percentage": random.randint(8, 12),
                "unit": "días"
            }
        }

    @staticmethod
    def get_purchase_orders():
        """
        Generates purchase orders trend.
        Endpoints: iv_pu_orders
        """
        weeks = ["Sem 1", "Sem 2", "Sem 3", "Sem 4"]
        return {
            "labels": weeks,
            "datasets": [
                {
                    "label": "Ordenadas",
                    "data": [random.randint(20, 40) for _ in weeks],
                    "color": "#0d6efd"
                },
                {
                    "label": "Recibidas",
                    "data": [random.randint(18, 35) for _ in weeks],
                    "color": "#198754"
                }
            ]
        }

    @staticmethod
    def get_vendor_distribution():
        """
        Generates vendor spend distribution.
        Endpoints: iv_pu_vendors
        """
        vendors = ["Proveedor A", "Proveedor B", "Proveedor C", "Otros"]
        return {
            "labels": vendors,
            "data": [
                random.randint(25, 35),  # Proveedor A
                random.randint(20, 30),  # Proveedor B
                random.randint(15, 25),  # Proveedor C
                random.randint(10, 20)   # Otros
            ],
            "colors": ["#0d6efd", "#198754", "#ffc107", "#6c757d"]
        }

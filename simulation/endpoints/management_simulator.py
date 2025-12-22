# -*- coding: utf-8 -*-

from ..core.utils import SimulationCore

class ManagementSimulator:
    """
    Simulator for Management (Gerencia) Dashboard endpoints.
    """

    @staticmethod
    def iv_mg_kpis():
        """
        Simulate Main KPIs for Management Dashboard.
        """
        return {
            'orders_approved': {'value': SimulationCore.get_random_int(40, 60), 'trend': 5},
            'new_designs': {'value': SimulationCore.get_random_int(10, 20), 'trend': 2},
            'replenishment': {'value': 0, 'trend': 0}, # Ideal state
            'orders_to_release': {'value': SimulationCore.get_random_int(40, 60), 'trend': -2},
            'violations': {'value': SimulationCore.get_random_int(30, 50), 'trend': -5},
            'orders_to_expedite': {'value': SimulationCore.get_random_int(40, 60), 'trend': 3},
            'active_projects': {'value': SimulationCore.get_random_int(1, 5), 'trend': 0},
            'late_orders': {'value': SimulationCore.get_random_int(1, 5), 'trend': -1},
        }

    @staticmethod
    def iv_mg_delivery_performance(days=7):
        """
        Simulate Delivery Performance (Rendimiento de Entrega).
        Returns: {on_time, fulfillment, efficiency}
        """
        return {
            'on_time': SimulationCore.get_random_float(85, 95, 2),
            'fulfillment': SimulationCore.get_random_float(88, 98, 2),
            'efficiency': SimulationCore.get_random_float(70, 85, 2)
        }

    @staticmethod
    def iv_mg_financial_impact():
        """
        Simulate Financial Impact metrics.
        """
        return {
            'release_delay_cost': f"${SimulationCore.get_random_float(40000, 50000, 2):,.2f}",
            'release_delay_days': f"{SimulationCore.get_random_float(1, 2, 2)} días",
            'rope_violation_cost': f"${SimulationCore.get_random_float(40000, 45000, 2):,.2f}",
            'rope_violation_days': f"{SimulationCore.get_random_float(1.5, 2.5, 2)} días",
            'late_orders_cost': f"${SimulationCore.get_random_float(300, 600, 2):,.2f}",
            'late_orders_days': "0 días"
        }

# -*- coding: utf-8 -*-

from ..core.utils import SimulationCore

class ManagementSimulator:
    """
    Simulator for Management (Gerencia) Dashboard endpoints.
    Maintains state to simulate continuous data flow.
    """
    
    _state = {}

    @classmethod
    def _init_state(cls):
        if not cls._state:
            cls._state = {
                'orders_approved': 50,
                'new_designs': 15,
                'replenishment': 0,
                'orders_to_release': 50,
                'violations': 40,
                'orders_to_expedite': 50,
                'active_projects': 3,
                'late_orders': 2,
                
                'on_time': 90.0,
                'fulfillment': 92.0,
                'efficiency': 78.0,
                
                'release_delay_cost': 45000.0,
                'release_delay_days': 1.5,
                'rope_violation_cost': 42000.0,
                'rope_violation_days': 2.0,
                'late_orders_cost': 450.0,
            }

    @staticmethod
    def iv_mg_kpis():
        """
        Simulate Main KPIs for Management Dashboard.
        """
        ManagementSimulator._init_state()
        s = ManagementSimulator._state
        
        # Evolve state
        s['orders_approved'] = int(SimulationCore.apply_random_walk(s['orders_approved'], 0.1, 30, 70))
        s['new_designs'] = int(SimulationCore.apply_random_walk(s['new_designs'], 0.1, 5, 25))
        s['orders_to_release'] = int(SimulationCore.apply_random_walk(s['orders_to_release'], 0.1, 30, 70))
        s['violations'] = int(SimulationCore.apply_random_walk(s['violations'], 0.1, 20, 60))
        s['orders_to_expedite'] = int(SimulationCore.apply_random_walk(s['orders_to_expedite'], 0.1, 30, 70))
        
        return {
            'orders_approved': {'value': s['orders_approved'], 'trend': SimulationCore.get_random_int(-5, 5)},
            'new_designs': {'value': s['new_designs'], 'trend': SimulationCore.get_random_int(-2, 2)},
            'replenishment': {'value': 0, 'trend': 0},
            'orders_to_release': {'value': s['orders_to_release'], 'trend': SimulationCore.get_random_int(-5, 5)},
            'violations': {'value': s['violations'], 'trend': SimulationCore.get_random_int(-5, 5)},
            'orders_to_expedite': {'value': s['orders_to_expedite'], 'trend': SimulationCore.get_random_int(-5, 5)},
            'active_projects': {'value': s['active_projects'], 'trend': 0},
            'late_orders': {'value': s['late_orders'], 'trend': 0},
        }

    @staticmethod
    def iv_mg_delivery_performance(days=7):
        """
        Simulate Delivery Performance (Rendimiento de Entrega).
        Returns: {on_time, fulfillment, efficiency}
        """
        ManagementSimulator._init_state()
        s = ManagementSimulator._state
        
        s['on_time'] = SimulationCore.apply_random_walk(s['on_time'], 0.02, 80, 99)
        s['fulfillment'] = SimulationCore.apply_random_walk(s['fulfillment'], 0.02, 85, 99)
        s['efficiency'] = SimulationCore.apply_random_walk(s['efficiency'], 0.03, 65, 90)
        
        return {
            'on_time': s['on_time'],
            'fulfillment': s['fulfillment'],
            'efficiency': s['efficiency']
        }

    @staticmethod
    def iv_mg_financial_impact():
        """
        Simulate Financial Impact metrics.
        """
        ManagementSimulator._init_state()
        s = ManagementSimulator._state
        
        s['release_delay_cost'] = SimulationCore.apply_random_walk(s['release_delay_cost'], 0.05, 30000, 60000)
        s['release_delay_days'] = SimulationCore.apply_random_walk(s['release_delay_days'], 0.05, 0.5, 3.0)
        s['rope_violation_cost'] = SimulationCore.apply_random_walk(s['rope_violation_cost'], 0.05, 30000, 50000)
        s['rope_violation_days'] = SimulationCore.apply_random_walk(s['rope_violation_days'], 0.05, 1.0, 3.0)
        s['late_orders_cost'] = SimulationCore.apply_random_walk(s['late_orders_cost'], 0.1, 200, 800)
        
        return {
            'release_delay_cost': f"${s['release_delay_cost']:,.2f}",
            'release_delay_days': f"{s['release_delay_days']:.2f} días",
            'rope_violation_cost': f"${s['rope_violation_cost']:,.2f}",
            'rope_violation_days': f"{s['rope_violation_days']:.2f} días",
            'late_orders_cost': f"${s['late_orders_cost']:,.2f}",
            'late_orders_days': "0 días"
        }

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

# -*- coding: utf-8 -*-

import random
import math
from datetime import datetime, timedelta

class SimulationCore:
    """
    Core utilities for generating synthetic industrial data.
    """

    @staticmethod
    def get_random_float(min_val, max_val, precision=2):
        """Generate a random float within range with specific precision."""
        val = random.uniform(min_val, max_val)
        return round(val, precision)

    @staticmethod
    def get_random_int(min_val, max_val):
        """Generate a random integer within range."""
        return random.randint(min_val, max_val)

    @staticmethod
    def get_random_choice(options):
        """Select a random item from a list."""
        return random.choice(options)

    @staticmethod
    def generate_time_series(start_date, days, base_value, trend=0, seasonality=0, noise_level=0):
        """
        Generate a time series data set.
        :param start_date: datetime object
        :param days: number of days to generate
        :param base_value: starting value
        :param trend: daily increment/decrement
        :param seasonality: amplitude of sine wave (7-day cycle)
        :param noise_level: max random deviation
        :return: list of dicts [{'date': 'YYYY-MM-DD', 'value': float}]
        """
        data = []
        for i in range(days):
            current_date = start_date + timedelta(days=i)
            
            # Trend component
            trend_val = i * trend
            
            # Seasonality component (7-day cycle)
            season_val = 0
            if seasonality:
                season_val = seasonality * math.sin((2 * math.pi * i) / 7)
            
            # Noise component
            noise_val = random.uniform(-noise_level, noise_level)
            
            final_value = base_value + trend_val + season_val + noise_val
            final_value = max(0, final_value) # Ensure non-negative
            
            data.append({
                'date': current_date.strftime('%Y-%m-%d'),
                'value': round(final_value, 2)
            })
        return data

    @staticmethod
    def generate_uuid():
        """Generate a pseudo-UUID string."""
        import uuid
        return str(uuid.uuid4())

    @staticmethod
    def apply_anomaly(value, probability=0.05, magnitude=1.5):
        """
        Apply a random anomaly (spike/drop) to a value.
        :param value: original value
        :param probability: chance of anomaly (0.0-1.0)
        :param magnitude: multiplier for the anomaly
        :return: modified value
        """
        if random.random() < probability:
            if random.choice([True, False]):
                return value * magnitude # Spike
            else:
                return value / magnitude # Drop
        return value

    @staticmethod
    def apply_random_walk(current_value, volatility=0.05, min_val=None, max_val=None, precision=2):
        """
        Generate next value based on current value (Random Walk).
        :param current_value: current value
        :param volatility: max percentage change (0.05 = 5%)
        :param min_val: minimum allowed value
        :param max_val: maximum allowed value
        :param precision: decimal precision
        :return: next value
        """
        change_pct = random.uniform(-volatility, volatility)
        next_val = current_value * (1 + change_pct)
        
        if min_val is not None:
            next_val = max(min_val, next_val)
        if max_val is not None:
            next_val = min(max_val, next_val)
            
        return round(next_val, precision)

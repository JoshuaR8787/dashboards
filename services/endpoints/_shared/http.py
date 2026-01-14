# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Shared HTTP Utilities
OData filter building and query parameter helpers
"""

from datetime import datetime, date


def build_date_filter(field_name, date_from=None, date_to=None):
    """
    Build OData date range filter.
    
    Args:
        field_name (str): Field name (e.g., 'fecha_prometida')
        date_from (datetime|date|str): Start date
        date_to (datetime|date|str): End date
    
    Returns:
        list: List of filter expressions
    """
    filters = []
    
    if date_from:
        date_str = format_date(date_from)
        filters.append(f"{field_name} ge '{date_str}'")
    
    if date_to:
        date_str = format_date(date_to)
        filters.append(f"{field_name} le '{date_str}'")
    
    return filters


def format_date(value):
    """
    Format date value to ISO string.
    
    Args:
        value (datetime|date|str): Date value
    
    Returns:
        str: ISO date string (YYYY-MM-DD)
    """
    if isinstance(value, datetime):
        return value.strftime('%Y-%m-%d')
    elif isinstance(value, date):
        return value.isoformat()
    elif isinstance(value, str):
        return value  # Assume already formatted
    else:
        raise ValueError(f"Unsupported date type: {type(value)}")


def build_equality_filter(field_name, value):
    """
    Build OData equality filter.
    
    Args:
        field_name (str): Field name
        value (str|int|float): Value
    
    Returns:
        str: Filter expression
    """
    if isinstance(value, str):
        return f"{field_name} eq '{value}'"
    else:
        return f"{field_name} eq {value}"


def combine_filters(filters):
    """
    Combine multiple filter expressions with AND.
    
    Args:
        filters (list): List of filter expressions
    
    Returns:
        str: Combined filter string
    """
    return " and ".join(f for f in filters if f)

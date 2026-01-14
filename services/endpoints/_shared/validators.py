# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Shared Validators
Parameter validation for endpoint requests
"""

from datetime import datetime, date


def validate_date_range(date_from, date_to):
    """
    Validate date range parameters.
    
    Args:
        date_from: Start date
        date_to: End date
    
    Returns:
        tuple: (is_valid, error_message)
    """
    if date_from and date_to:
        # Convert to datetime if needed
        df = parse_date(date_from) if not isinstance(date_from, (datetime, date)) else date_from
        dt = parse_date(date_to) if not isinstance(date_to, (datetime, date)) else date_to
        
        if df > dt:
            return False, "date_from must be before or equal to date_to"
    
    return True, None


def parse_date(value):
    """
    Parse date string to datetime.
    
    Args:
        value (str): Date string (ISO format)
    
    Returns:
        datetime: Parsed datetime
    
    Raises:
        ValueError: If parsing fails
    """
    if isinstance(value, (datetime, date)):
        return value
    
    try:
        return datetime.fromisoformat(value.replace('Z', '+00:00'))
    except:
        try:
            return datetime.strptime(value, '%Y-%m-%d')
        except:
            raise ValueError(f"Invalid date format: {value}. Expected ISO format (YYYY-MM-DD)")


def validate_required_keys(data, required_keys):
    """
    Validate that response data contains required keys.
    
    Args:
        data (dict|list): Response data
        required_keys (list): List of required key names
    
    Returns:
        tuple: (is_valid, missing_keys)
    """
    if isinstance(data, list):
        if not data:
            return True, []  # Empty list is valid
        # Check first record
        data = data[0]
    
    if not isinstance(data, dict):
        return False, required_keys
    
    missing = [key for key in required_keys if key not in data]
    return len(missing) == 0, missing

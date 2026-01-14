# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Shared Error Utilities
Controlled error responses for Odoo controllers
"""

import logging

_logger = logging.getLogger(__name__)


def format_error_response(error, endpoint=None, mode=None):
    """
    Format exception as JSON response for front-end.
    
    Args:
        error (Exception): Exception object
        endpoint (str): Endpoint name (optional)
        mode (str): Current mode (REAL, SIM, FALLBACK)
    
    Returns:
        dict: JSON-serializable error response
    """
    # Check if error has to_dict method (custom ServiceError)
    if hasattr(error, 'to_dict'):
        response = error.to_dict()
    else:
        response = {
            'error': True,
            'error_type': error.__class__.__name__,
            'message': str(error),
            'endpoint': endpoint,
            'details': {}
        }
    
    # Add mode context
    if mode:
        response['mode'] = mode
    
    # Log error
    _logger.error(f"Error in endpoint {endpoint} (mode: {mode}): {error}")
    
    return response


def safe_error_response(message, endpoint=None):
    """
    Create safe generic error response (no sensitive details).
    
    Args:
        message (str): User-friendly error message
        endpoint (str): Endpoint name
    
    Returns:
        dict: JSON error response
    """
    return {
        'error': True,
        'message': message,
        'endpoint': endpoint,
        'status': 'offline'
    }

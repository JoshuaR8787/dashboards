# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Services Configuration
Central configuration for real data services (iDempiere integration)
"""

import os
import logging

_logger = logging.getLogger(__name__)

# === SIMULATION MODE FLAGS ===
# Set USE_SIMULATION=1 to always use simulation (development/demo mode)
# Set USE_SIMULATION=0 to use real iDempiere data (production mode)
USE_SIMULATION = int(os.getenv('USE_SIMULATION', '0'))

# Set USE_HYBRID_FALLBACK=1 to automatically fall back to simulation if real endpoint fails
# This ensures dashboards always load, even if iDempiere is unreachable
USE_HYBRID_FALLBACK = int(os.getenv('USE_HYBRID_FALLBACK', '1'))

# === HTTP CLIENT CONFIGURATION ===
REQUEST_TIMEOUT = int(os.getenv('REQUEST_TIMEOUT', '30'))  # seconds
MAX_RETRIES = int(os.getenv('MAX_RETRIES', '3'))
RETRY_BACKOFF_FACTOR = float(os.getenv('RETRY_BACKOFF_FACTOR', '1.0'))  # seconds

# === CACHE CONFIGURATION ===
CACHE_TTL = int(os.getenv('CACHE_TTL', '60'))  # seconds (for production data caching)
ENABLE_CACHE = int(os.getenv('ENABLE_CACHE', '0'))  # Disabled by default for today's demo

# === LOGGING ===
LOG_REQUESTS = int(os.getenv('LOG_REQUESTS', '1'))  # Log all endpoint requests
LOG_RESPONSES = int(os.getenv('LOG_RESPONSES', '0'))  # Log response bodies (verbose)

# === iDEMPIERE CONFIGURATION ===
# These are read from Odoo ir.config_parameter in runtime
# Documented here for reference
IDEMPIERE_CONFIG_KEYS = {
    'url': 'sismode.idempiere.url',  # Default: https://contabilidad.sismode.com/api/v1
    'user': 'sismode.idempiere.user',  # Default: PATRICIO SANCHEZ
    'password': 'sismode.idempiere.password',  # Must be set in Odoo
    'client_id': 'sismode.idempiere.client_id',  # Default: 1000002
    'role_id': 'sismode.idempiere.role_id',  # Default: 1000149
    'org_id': 'sismode.idempiere.org_id',  # Default: 1000012
    'warehouse_id': 'sismode.idempiere.warehouse_id',  # Default: 1000141
}


def get_mode_description():
    """Get human-readable description of current mode."""
    if USE_SIMULATION:
        return "SIMULATION (all data is fictional)"
    elif USE_HYBRID_FALLBACK:
        return "REAL with FALLBACK (real data, simulation on failure)"
    else:
        return "REAL ONLY (no fallback, may fail if iDempiere unreachable)"


def log_config():
    """Log current configuration (for debugging)."""
    _logger.info("=== SISMODE Services Configuration ===")
    _logger.info(f"Mode: {get_mode_description()}")
    _logger.info(f"USE_SIMULATION: {USE_SIMULATION}")
    _logger.info(f"USE_HYBRID_FALLBACK: {USE_HYBRID_FALLBACK}")
    _logger.info(f"REQUEST_TIMEOUT: {REQUEST_TIMEOUT}s")
    _logger.info(f"MAX_RETRIES: {MAX_RETRIES}")
    _logger.info(f"CACHE_TTL: {CACHE_TTL}s (enabled: {ENABLE_CACHE})")
    _logger.info("=" * 40)

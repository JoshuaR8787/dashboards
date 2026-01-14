# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Services Controller
Unified proxy controller for dsh_* endpoints with hybrid REAL+SIMULATION mode

This controller:
1. Resolves endpoint names via registry (handles aliases)
2. Validates filter parameters
3. Routes to REAL or SIMULATION based on configuration
4. Implements fallback mechanism (REAL → SIM on failure)
5. Logs all requests with mode markers (REAL|SIM|FALLBACK)
"""

import logging
import time
from odoo import http
from odoo.http import request

# Import services infrastructure
from ..config import USE_SIMULATION, USE_HYBRID_FALLBACK, log_config
from ..endpoints.registry import resolve_endpoint, get_metadata, is_supported
from ..core.http_client import create_client
from ..core.exceptions import ServiceError, AuthenticationError, EndpointNotFoundError, TimeoutError, NetworkError
from ..endpoints._shared.errors import format_error_response, safe_error_response

_logger = logging.getLogger(__name__)

# Log configuration on module load
log_config()


class ProductionDashboardServicesController(http.Controller):
    """
    Unified controller for production dashboard endpoints.
    
    Routes:
        /production_dashboard/api/<endpoint_name>
    """
    
    @http.route('/production_dashboard/api/<string:endpoint_name>', type='json', auth='user', methods=['POST'])
    def proxy_endpoint(self, endpoint_name, **kwargs):
        """
        Proxy endpoint request to REAL or SIMULATION.
        
        Args:
            endpoint_name (str): Endpoint name (may be alias, e.g., dsh_OP_cumplida)
            **kwargs: Filter parameters (date_from, date_to, op_codigo, etc.)
        
        Returns:
            dict|list: Endpoint response data
        """
        start_time = time.time()
        mode = None
        
        try:
            # === STEP 1: Resolve canonical endpoint name ===
            if not is_supported(endpoint_name):
                _logger.warning(f"Unsupported endpoint requested: {endpoint_name}")
                return safe_error_response(
                    f"Endpoint '{endpoint_name}' not found",
                    endpoint=endpoint_name
                )
            
            canonical_name = resolve_endpoint(endpoint_name)
            metadata = get_metadata(canonical_name)
            
            _logger.info(f"→ Request: {endpoint_name} (canonical: {canonical_name})")
            
            # === STEP 2: Determine mode (REAL or SIM) ===
            if USE_SIMULATION:
                mode = 'SIM'
                result = self._call_simulation(canonical_name, metadata, kwargs)
            else:
                mode = 'REAL'
                try:
                    result = self._call_real(canonical_name, metadata, kwargs)
                except (ServiceError, Exception) as e:
                    # === STEP 3: Fallback to simulation if enabled ===
                    if USE_HYBRID_FALLBACK:
                        _logger.warning(f"REAL endpoint failed, falling back to SIMULATION: {e}")
                        mode = 'FALLBACK'
                        result = self._call_simulation(canonical_name, metadata, kwargs)
                    else:
                        raise
            
            # === STEP 4: Log success ===
            duration_ms = int((time.time() - start_time) * 1000)
            record_count = len(result) if isinstance(result, list) else 1
            _logger.info(f"✓ [{mode}] {canonical_name} → {record_count} records ({duration_ms}ms)")
            
            return result
            
        except ServiceError as e:
            # === STEP 5: Handle service errors ===
            duration_ms = int((time.time() - start_time) * 1000)
            _logger.error(f"✗ [{mode or 'UNKNOWN'}] {endpoint_name} → ERROR ({duration_ms}ms): {e}")
            return format_error_response(e, endpoint=endpoint_name, mode=mode)
            
        except Exception as e:
            # === STEP 6: Handle unexpected errors ===
            duration_ms = int((time.time() - start_time) * 1000)
            _logger.exception(f"✗ [{mode or 'UNKNOWN'}] {endpoint_name} → UNEXPECTED ERROR ({duration_ms}ms)")
            return safe_error_response(
                "An unexpected error occurred. Please check server logs.",
                endpoint=endpoint_name
            )
    
    def _call_real(self, endpoint_name, metadata, filters):
        """
        Call real iDempiere endpoint.
        
        Args:
            endpoint_name (str): Canonical endpoint name
            metadata (dict): Endpoint metadata from registry
            filters (dict): Filter parameters
        
        Returns:
            list: Response data
        
        Raises:
            ServiceError: On any error
        """
        # Create HTTP client
        client = create_client(request.env)
        
        # Get iDempiere view name
        view_name = metadata['view_name']
        
        # Fetch data
        records = client.get_data(view_name, filters)
        
        return records
    
    def _call_simulation(self, endpoint_name, metadata, filters):
        """
        Call simulation endpoint.
        
        Args:
            endpoint_name (str): Canonical endpoint name
            metadata (dict): Endpoint metadata from registry
            filters (dict): Filter parameters
        
        Returns:
            list: Simulated response data
        """
        # Import dsh_adapters
        from ...simulation.endpoints.dsh_adapters import get_adapter_function
        
        try:
            # Get adapter function for this endpoint
            adapter_func = get_adapter_function(endpoint_name)
            
            # Call adapter with filters
            _logger.debug(f"Calling simulation adapter for {endpoint_name} (filters: {filters})")
            result = adapter_func(filters)
            
            return result
            
        except AttributeError:
            # Endpoint not found in adapters - return empty placeholder
            _logger.warning(f"Simulation adapter not found for {endpoint_name}")
            return []
        except Exception as e:
            # Unexpected error in simulation
            _logger.exception(f"Simulation error for {endpoint_name}: {e}")
            return []
    
    # === NEW: DATASOURCE GATEWAY (datasource_id instead of dsh_* endpoints) ===
    
    @http.route('/production_dashboard/api/datasource/<string:datasource_id>', type='json', auth='user', methods=['POST'])
    def get_datasource_data(self, datasource_id, **filters):
        """
        DataSource gateway - decouples dashboards from dsh_* models.
        
        Args:
            datasource_id (str): Datasource identifier (e.g., 'prod.ordenes_produccion')
            **filters: Filter parameters (date_from, date_to, etc.)
        
        Returns:
            dict: {ok: true, data: [...]} or {ok: false, error_code: ..., message: ...}
        """
        from ..datasources.registry import (
            get_datasource, 
            is_datasource_supported, 
            validate_filters,
            get_transformer
        )
        
        start_time = time.time()
        mode = None
        
        try:
            # === STEP 1: Validate datasource ===
            if not is_datasource_supported(datasource_id):
                _logger.warning(f"Unsupported datasource requested: {datasource_id}")
                return {
                    'ok': False,
                    'error_code': 'DATASOURCE_NOT_FOUND',
                    'message': f"Datasource '{datasource_id}' not found in registry"
                }
            
            datasource = get_datasource(datasource_id)
            _logger.info(f"→ DataSource Request: {datasource_id} → {datasource['model']}")
            
            # === STEP 2: Validate filters ===
            is_valid, unsupported = validate_filters(datasource_id, filters)
            if not is_valid:
                _logger.warning(f"Unsupported filters for {datasource_id}: {unsupported}")
                return {
                    'ok': False,
                    'error_code': 'INVALID_FILTERS',
                    'message': f"Unsupported filters: {', '.join(unsupported)}",
                    'supported_filters': datasource['supported_filters']
                }
            
            # === STEP 3: Determine mode (REAL or SIM) ===
            if USE_SIMULATION:
                mode = 'SIM'
                raw_data = self._call_datasource_simulation(datasource_id, datasource, filters)
            else:
                mode = 'REAL'
                try:
                    raw_data = self._call_datasource_real(datasource_id, datasource, filters)
                except (ServiceError, Exception) as e:
                    # === STEP 4: Fallback to simulation if enabled ===
                    if USE_HYBRID_FALLBACK:
                        _logger.warning(f"REAL datasource failed, falling back to SIMULATION: {e}")
                        mode = 'FALLBACK'
                        raw_data = self._call_datasource_simulation(datasource_id, datasource, filters)
                    else:
                        raise
            
            # === STEP 5: Transform data ===
            transformer = get_transformer(datasource_id)
            transformed_data = transformer(raw_data)
            
            # === STEP 6: Log success ===
            duration_ms = int((time.time() - start_time) * 1000)
            record_count = len(transformed_data) if isinstance(transformed_data, list) else 1
            _logger.info(f"✓ [{mode}] {datasource_id} → {record_count} records ({duration_ms}ms)")
            
            return {
                'ok': True,
                'data': transformed_data,
                'metadata': {
                    'datasource_id': datasource_id,
                    'model': datasource['model'],
                    'mode': mode,
                    'record_count': record_count,
                    'duration_ms': duration_ms
                }
            }
            
        except ServiceError as e:
            # === STEP 7: Handle service errors ===
            duration_ms = int((time.time() - start_time) * 1000)
            _logger.error(f"✗ [{mode or 'UNKNOWN'}] {datasource_id} → ERROR ({duration_ms}ms): {e}")
            return {
                'ok': False,
                'error_code': e.__class__.__name__,
                'message': str(e),
                'details': e.details if hasattr(e, 'details') else {}
            }
            
        except Exception as e:
            # === STEP 8: Handle unexpected errors ===
            duration_ms = int((time.time() - start_time) * 1000)
            _logger.exception(f"✗ [{mode or 'UNKNOWN'}] {datasource_id} → UNEXPECTED ERROR ({duration_ms}ms)")
            return {
                'ok': False,
                'error_code': 'INTERNAL_ERROR',
                'message': 'An unexpected error occurred. Please check server logs.'
            }
    
    def _call_datasource_real(self, datasource_id, datasource, filters):
        """
        Call real iDempiere datasource.
        
        Args:
            datasource_id (str): Datasource identifier
            datasource (dict): Datasource configuration
            filters (dict): Filter parameters
        
        Returns:
            list: Raw response data from iDempiere
        """
        # Create HTTP client
        client = create_client(request.env)
        
        # Get model name
        model_name = datasource['model']
        
        # Merge filters with default params
        params = datasource.get('default_params', {}).copy()
        
        # Build OData filter from filters
        if filters:
            odata_filter = client.build_odata_filter(filters)
            if odata_filter:
                params['$filter'] = odata_filter
        
        # Fetch data
        _logger.debug(f"Fetching from iDempiere: {model_name} with params {params}")
        records = client.get_data(model_name, filters)
        
        return records
    
    def _call_datasource_simulation(self, datasource_id, datasource, filters):
        """
        Call simulation datasource.
        
        Args:
            datasource_id (str): Datasource identifier
            datasource (dict): Datasource configuration
            filters (dict): Filter parameters
        
        Returns:
            list: Simulated response data
        """
        # Import simulation datasource registry
        from ...simulation.datasources.registry import get_datasource_data
        
        try:
            _logger.debug(f"Calling simulation for datasource: {datasource_id}")
            result = get_datasource_data(datasource_id, filters)
            return result
            
        except Exception as e:
            # Simulation error - return empty
            _logger.exception(f"Simulation error for datasource {datasource_id}: {e}")
            return []

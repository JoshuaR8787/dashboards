# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — HTTP Client
Robust HTTP client for iDempiere REST API integration

Reuses authentication logic from sismode.production.overview model
Provides OData query building, retry logic, timeout handling, and comprehensive logging
"""

import logging
import requests
import time
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from .exceptions import (
    AuthenticationError, 
    EndpointNotFoundError, 
    TimeoutError as ServiceTimeoutError,
    NetworkError,
    ConfigurationError
)
from ..config import REQUEST_TIMEOUT, MAX_RETRIES, RETRY_BACKOFF_FACTOR, LOG_REQUESTS, LOG_RESPONSES

_logger = logging.getLogger(__name__)


class IDempiereClient:
    """
    HTTP client for iDempiere REST API.
    
    Integrates with Odoo's ir.config_parameter for credentials.
    Provides token management, request building, and error handling.
    """
    
    def __init__(self, env):
        """
        Initialize client with Odoo environment.
        
        Args:
            env: Odoo environment (for accessing ir.config_parameter and models)
        """
        self.env = env
        self._token = None
        self._token_expiry = 0
        self._config = None
    
    def _get_config(self):
        """Get iDempiere configuration from ir.config_parameter."""
        if self._config:
            return self._config
        
        ICP = self.env['ir.config_parameter'].sudo()
        self._config = {
            'url': ICP.get_param('sismode.idempiere.url', 'https://contabilidad.sismode.com/api/v1'),
            'user': ICP.get_param('sismode.idempiere.user', 'PATRICIO SANCHEZ'),
            'password': ICP.get_param('sismode.idempiere.password', ''),
            'client_id': int(ICP.get_param('sismode.idempiere.client_id', '1000002')),
            'role_id': int(ICP.get_param('sismode.idempiere.role_id', '1000149')),
            'org_id': int(ICP.get_param('sismode.idempiere.org_id', '1000012')),
            'warehouse_id': int(ICP.get_param('sismode.idempiere.warehouse_id', '1000141')),
        }
        
        if not self._config['password']:
            raise ConfigurationError(
                "iDempiere password not configured. Set 'sismode.idempiere.password' in ir.config_parameter",
                details={'config_key': 'sismode.idempiere.password'}
            )
        
        return self._config
    
    def _get_token(self, force_refresh=False):
        """
        Get JWT token for authentication.
        
        Args:
            force_refresh (bool): Force token refresh even if cached
        
        Returns:
            str: JWT token
        
        Raises:
            AuthenticationError: If authentication fails
        """
        # Check if cached token is still valid (simple time-based check)
        if not force_refresh and self._token and time.time() < self._token_expiry:
            return self._token
        
        config = self._get_config()
        url = f"{config['url']}/auth/tokens"
        headers = {'Content-Type': 'application/json'}
        
        payload = {
            "userName": config['user'],
            "password": config['password'],
            "parameters": {
                "clientId": config['client_id'],
                "roleId": config['role_id'],
                "organizationId": config['org_id'],
                "warehouseId": config['warehouse_id'],
                "language": "en_US"
            }
        }
        
        try:
            session = requests.Session()
            retries = Retry(
                total=MAX_RETRIES, 
                backoff_factor=RETRY_BACKOFF_FACTOR, 
                status_forcelist=[502, 503, 504]
            )
            session.mount('https://', HTTPAdapter(max_retries=retries))
            
            _logger.info(f"Authenticating with iDempiere as {config['user']}")
            response = session.post(url, json=payload, headers=headers, verify=False, timeout=REQUEST_TIMEOUT)
            response.raise_for_status()
            
            token = response.json().get("token")
            if not token:
                raise AuthenticationError("Token not found in response", details={'response': response.json()})
            
            # Cache token for 30 minutes (conservative estimate)
            self._token = token
            self._token_expiry = time.time() + (30 * 60)
            
            _logger.info("✓ Authentication successful")
            return token
            
        except requests.exceptions.Timeout as e:
            raise ServiceTimeoutError(f"Authentication timeout: {e}", details={'url': url})
        except requests.exceptions.ConnectionError as e:
            raise NetworkError(f"Connection error during authentication: {e}", details={'url': url})
        except requests.exceptions.HTTPError as e:
            raise AuthenticationError(
                f"Authentication failed: HTTP {e.response.status_code}",
                details={'status_code': e.response.status_code, 'response': e.response.text}
            )
        except Exception as e:
            raise AuthenticationError(f"Unexpected authentication error: {e}")
    
    def build_url(self, view_name, params=None):
        """
        Build full URL for iDempiere model endpoint.
        
        Args:
            view_name (str): iDempiere view/model name (e.g., 'ia_overview_compat')
            params (dict): Query parameters (OData filters, etc.)
        
        Returns:
            tuple: (url, params_dict)
        """
        config = self._get_config()
        base_url = f"{config['url']}/models/{view_name}"
        
        # Prepare query parameters
        req_params = params.copy() if params else {}
        
        # Set default limit if not specified
        if '$limit' not in req_params:
            req_params['$limit'] = 500
        
        return base_url, req_params
    
    def build_odata_filter(self, filters):
        """
        Build OData $filter string from dict.
        
        Args:
            filters (dict): Filter parameters
                - date_from, date_to: datetime objects or ISO strings
                - estado_actual, op_codigo, etc.: string values
        
        Returns:
            str: OData $filter expression
        
        Example:
            {'date_from': '2024-01-01', 'date_to': '2024-01-31', 'estado_actual': 'Finalizado'}
            → "fecha_prometida ge '2024-01-01' and fecha_prometida le '2024-01-31' and estado_actual eq 'Finalizado'"
        """
        filter_parts = []
        
        # Date range filters
        if 'date_from' in filters:
            date_str = filters['date_from']
            if hasattr(date_str, 'strftime'):
                date_str = date_str.strftime('%Y-%m-%d')
            filter_parts.append(f"fecha_prometida ge '{date_str}'")
        
        if 'date_to' in filters:
            date_str = filters['date_to']
            if hasattr(date_str, 'strftime'):
                date_str = date_str.strftime('%Y-%m-%d')
            filter_parts.append(f"fecha_prometida le '{date_str}'")
        
        # Equality filters
        for key, value in filters.items():
            if key not in ['date_from', 'date_to'] and value is not None:
                filter_parts.append(f"{key} eq '{value}'")
        
        return " and ".join(filter_parts) if filter_parts else None
    
    def request(self, method, url, **kwargs):
        """
        Execute HTTP request with retry logic and error handling.
        
        Args:
            method (str): HTTP method (GET, POST, etc.)
            url (str): Full URL
            **kwargs: Additional arguments for requests (params, json, etc.)
        
        Returns:
            requests.Response: Response object
        
        Raises:
            ServiceTimeoutError, NetworkError, EndpointNotFoundError
        """
        session = requests.Session()
        retries = Retry(
            total=MAX_RETRIES,
            backoff_factor=RETRY_BACKOFF_FACTOR,
            status_forcelist=[502, 503, 504]
        )
        session.mount('https://', HTTPAdapter(max_retries=retries))
        
        # Set timeout if not provided
        if 'timeout' not in kwargs:
            kwargs['timeout'] = REQUEST_TIMEOUT
        
        # Disable SSL verification (iDempiere may use self-signed cert)
        kwargs['verify'] = False
        
        try:
            start_time = time.time()
            response = session.request(method, url, **kwargs)
            duration_ms = int((time.time() - start_time) * 1000)
            
            if LOG_REQUESTS:
                _logger.info(f"{method} {url} → {response.status_code} ({duration_ms}ms)")
            
            if response.status_code == 404:
                raise EndpointNotFoundError(f"Endpoint not found: {url}", details={'url': url})
            
            response.raise_for_status()
            return response
            
        except requests.exceptions.Timeout as e:
            raise ServiceTimeoutError(f"Request timeout: {url}", details={'url': url, 'timeout': kwargs['timeout']})
        except requests.exceptions.ConnectionError as e:
            raise NetworkError(f"Connection error: {url}", details={'url': url, 'error': str(e)})
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                raise EndpointNotFoundError(f"Endpoint not found: {url}", details={'url': url})
            raise NetworkError(
                f"HTTP error {e.response.status_code}: {url}",
                details={'status_code': e.response.status_code, 'response': e.response.text}
            )
    
    def get_data(self, view_name, filters=None):
        """
        Fetch data from iDempiere model/view.
        
        Args:
            view_name (str): iDempiere view name
            filters (dict): Filter parameters (date_from, date_to, etc.)
        
        Returns:
            list: List of record dicts
        
        Raises:
            AuthenticationError, EndpointNotFoundError, TimeoutError, NetworkError
        """
        # Get authentication token
        token = self._get_token()
        
        # Build URL and parameters
        url, params = self.build_url(view_name)
        
        # Add OData filter if provided
        if filters:
            odata_filter = self.build_odata_filter(filters)
            if odata_filter:
                params['$filter'] = odata_filter
        
        # Set headers
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {token}'
        }
        
        # Execute request
        response = self.request('GET', url, params=params, headers=headers)
        
        # Parse response
        data = response.json()
        records = data.get('records', [])
        
        if LOG_RESPONSES:
            _logger.debug(f"Received {len(records)} records from {view_name}")
        
        return records


# Convenience function for quick access
def create_client(env):
    """
    Create IDempiereClient instance.
    
    Args:
        env: Odoo environment
    
    Returns:
        IDempiereClient: Configured client
    """
    return IDempiereClient(env)

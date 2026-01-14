# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Service Exceptions
Custom exception hierarchy for robust error handling
"""


class ServiceError(Exception):
    """Base exception for all service-layer errors."""
    
    def __init__(self, message, endpoint=None, details=None):
        super().__init__(message)
        self.endpoint = endpoint
        self.details = details or {}
    
    def to_dict(self):
        """Convert exception to JSON-serializable dict."""
        return {
            'error': True,
            'error_type': self.__class__.__name__,
            'message': str(self),
            'endpoint': self.endpoint,
            'details': self.details
        }


class AuthenticationError(ServiceError):
    """Raised when iDempiere authentication fails."""
    pass


class EndpointNotFoundError(ServiceError):
    """Raised when endpoint is not registered or iDempiere returns 404."""
    pass


class TimeoutError(ServiceError):
    """Raised when request exceeds timeout threshold."""
    pass


class DataValidationError(ServiceError):
    """Raised when response data fails validation (missing keys, malformed)."""
    pass


class NetworkError(ServiceError):
    """Raised when network connectivity issues occur."""
    pass


class ConfigurationError(ServiceError):
    """Raised when required configuration is missing or invalid."""
    pass

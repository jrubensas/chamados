"""
Audit middleware
"""
from django.utils.deprecation import MiddlewareMixin
from apps.audit.models import AuditLog
from apps.common.utils import get_client_ip


class AuditLogMiddleware(MiddlewareMixin):
    """
    Middleware to log all requests
    """
    def process_request(self, request):
        """
        Store request information for later use in views
        """
        request._audit_info = {
            'ip_address': get_client_ip(request),
            'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            'request_path': request.path,
            'request_method': request.method,
        }
        return None
    
    def process_response(self, request, response):
        """
        Log the request if needed
        """
        # Only log if it's an API request and user is authenticated
        if (hasattr(request, 'user') and 
            request.user.is_authenticated and 
            request.path.startswith('/api/')):
            
            # Skip logging for certain endpoints
            skip_paths = ['/api/docs/', '/api/redoc/', '/api/v1/auth/login/']
            if any(request.path.startswith(path) for path in skip_paths):
                return response
            
            # Log will be created in views/signals if needed
            pass
        
        return response



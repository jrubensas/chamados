"""
Corporation middleware
"""
from django.utils.deprecation import MiddlewareMixin
from django.http import Http404
from apps.corporations.models import Corporation


class CorporationMiddleware(MiddlewareMixin):
    """
    Middleware to extract and validate corporation code from request
    """
    def process_request(self, request):
        """
        Extract corporation code from URL or header
        """
        # Skip for public endpoints
        if request.path.startswith('/api/v1/public/'):
            return None
        
        # Skip for admin and docs
        if request.path.startswith('/admin/') or request.path.startswith('/api/docs/'):
            return None
        
        # Get corporation code from header or URL
        corporation_code = request.headers.get('X-Corporation-Code') or \
                          request.GET.get('corporation_code')
        
        if corporation_code:
            try:
                corporation = Corporation.objects.get(
                    code=corporation_code,
                    is_active=True
                )
                request.corporation = corporation
            except Corporation.DoesNotExist:
                raise Http404("Corporação não encontrada ou inativa")
        else:
            # For authenticated users, try to get from their default corporation
            if hasattr(request, 'user') and request.user.is_authenticated:
                try:
                    from apps.accounts.models import UserCorporation
                    user_corp = UserCorporation.objects.filter(
                        user=request.user,
                        is_active=True
                    ).select_related('corporation').first()
                    if user_corp:
                        request.corporation = user_corp.corporation
                    else:
                        request.corporation = None
                except Exception:
                    request.corporation = None
            else:
                request.corporation = None
        
        return None


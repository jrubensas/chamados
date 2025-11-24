"""
URL configuration for ticket system
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from django.conf.urls.i18n import i18n_patterns
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi

schema_view = get_schema_view(
    openapi.Info(
        title="Ticket Management System API",
        default_version='v1',
        description="API para sistema de gerenciamento de chamados e base de conhecimento",
        terms_of_service="https://www.google.com/policies/terms/",
        contact=openapi.Contact(email="contact@ticketsystem.com"),
        license=openapi.License(name="Proprietary License"),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),
    
    # API Documentation
    path('api/docs/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('api/redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
    
    # API v1
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/corporations/', include('apps.corporations.urls')),
    path('api/v1/tickets/', include('apps.tickets.urls')),
    path('api/v1/knowledge/', include('apps.knowledge.urls')),
    path('api/v1/audit/', include('apps.audit.urls')),
    
    # Public endpoints (no corporation code required)
    path('api/v1/public/', include('apps.tickets.urls_public')),
    path('api/v1/public/auth/', include('apps.accounts.urls_public')),
]

# Internationalization URLs
urlpatterns += i18n_patterns(
    path('', include('apps.common.urls')),
)

# Static and media files
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

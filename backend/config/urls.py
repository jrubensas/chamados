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

# Configuração de segurança JWT para a documentação
security_definitions = {
    'Bearer': {
        'type': 'apiKey',
        'name': 'Authorization',
        'in': 'header',
        'description': 'Token JWT no formato: Bearer <token>'
    },
    'CorporationCode': {
        'type': 'apiKey',
        'name': 'X-Corporation-Code',
        'in': 'header',
        'description': 'Código da corporação (obrigatório para a maioria dos endpoints)'
    }
}

# Configuração do schema OpenAPI para documentação
schema_view = get_schema_view(
    openapi.Info(
        title="Ticket Management System API",
        default_version='v1',
        description="""
        # API de Sistema de Gerenciamento de Chamados
        
        API completa para gerenciamento de chamados (tickets), base de conhecimento, corporações e auditoria.
        
        ## Autenticação
        
        A API utiliza autenticação JWT (JSON Web Token). Para autenticar suas requisições:
        
        1. Faça login através do endpoint `/api/v1/auth/login/` para obter os tokens
        2. Use o token de acesso (access token) no header `Authorization: Bearer <token>`
        3. O token de acesso expira em 1 hora. Use o refresh token para obter um novo token
        
        ## Headers Obrigatórios
        
        - `Authorization`: Bearer token JWT (para endpoints autenticados)
        - `X-Corporation-Code`: Código da corporação (para endpoints que requerem corporação)
        - `Content-Type`: application/json
        
        ## Endpoints Principais
        
        - **Autenticação**: `/api/v1/auth/` - Login, registro, perfil, 2FA
        - **Corporações**: `/api/v1/corporations/` - Gerenciamento de corporações
        - **Chamados**: `/api/v1/tickets/` - CRUD de tickets, comentários, anexos
        - **Base de Conhecimento**: `/api/v1/knowledge/` - Artigos, categorias, tags
        - **Auditoria**: `/api/v1/audit/` - Logs de auditoria (somente leitura)
        - **Público**: `/api/v1/public/` - Endpoints públicos (sem autenticação)
        
        ## Paginação
        
        Todos os endpoints de listagem utilizam paginação com 20 itens por página.
        
        ## Filtros e Busca
        
        A maioria dos endpoints suporta:
        - Filtros por campos específicos
        - Busca textual em campos relevantes
        - Ordenação por campos específicos
        
        ## Códigos de Status HTTP
        
        - `200 OK`: Requisição bem-sucedida
        - `201 Created`: Recurso criado com sucesso
        - `400 Bad Request`: Dados inválidos
        - `401 Unauthorized`: Não autenticado
        - `403 Forbidden`: Sem permissão
        - `404 Not Found`: Recurso não encontrado
        - `500 Internal Server Error`: Erro do servidor
        """,
        terms_of_service="https://www.google.com/policies/terms/",
        contact=openapi.Contact(
            name="Suporte Técnico",
            email="contact@ticketsystem.com",
            url="https://ticketsystem.com/support"
        ),
        license=openapi.License(
            name="Proprietary License",
            url="https://ticketsystem.com/license"
        ),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
    security=[],
)

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),
    
    # API Documentation
    path('api/docs/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('api/redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
    path('api/swagger.json', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('api/swagger.yaml', schema_view.without_ui(cache_timeout=0), name='schema-yaml'),
    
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

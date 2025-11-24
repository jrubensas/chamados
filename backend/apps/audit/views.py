"""
Views for audit app
"""
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.utils import timezone
from datetime import timedelta

from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para Logs de Auditoria (somente leitura)
    
    Permite visualizar logs de auditoria do sistema.
    Superusuários podem ver todos os logs.
    Admins podem ver logs de sua corporação.
    Usuários regulares podem ver apenas seus próprios logs.
    Suporta filtros por tipo de ação, modelo e usuário.
    Suporta filtro por período (parâmetro 'days').
    """
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['action_type', 'model_name', 'user']
    search_fields = ['action', 'description', 'model_name']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        corporation = getattr(self.request, 'corporation', None)
        
        queryset = AuditLog.objects.all()
        
        # Superusers can see all logs
        if user.is_superuser:
            if corporation:
                queryset = queryset.filter(corporation=corporation)
        else:
            # Regular users can only see logs from their corporations
            if corporation:
                from apps.accounts.models import UserCorporation
                user_corp = UserCorporation.objects.filter(
                    user=user,
                    corporation=corporation,
                    is_active=True
                ).first()
                
                if not user_corp or user_corp.role != 'admin':
                    # Non-admins can only see their own logs
                    queryset = queryset.filter(user=user, corporation=corporation)
                else:
                    # Admins can see all logs from their corporation
                    queryset = queryset.filter(corporation=corporation)
            else:
                queryset = queryset.filter(user=user)
        
        # Date range filter
        days = self.request.query_params.get('days', None)
        if days:
            try:
                days = int(days)
                date_from = timezone.now() - timedelta(days=days)
                queryset = queryset.filter(created_at__gte=date_from)
            except ValueError:
                pass
        
        return queryset


"""
Views for knowledge app
"""
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import KnowledgeBase, KnowledgeCategory, KnowledgeTag
from .serializers import (
    KnowledgeBaseSerializer, KnowledgeCategorySerializer, KnowledgeTagSerializer
)
from apps.audit.utils import create_audit_log


class KnowledgeBaseViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Base de Conhecimento
    
    Permite criar, listar, atualizar e deletar artigos da base de conhecimento.
    Usuários não-admin só veem artigos publicados e aprovados.
    Suporta filtros por status de publicação, aprovação e categoria.
    Suporta busca por título, conteúdo e resumo.
    """
    serializer_class = KnowledgeBaseSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['is_published', 'is_approved', 'category']
    search_fields = ['title', 'content', 'summary']
    ordering_fields = ['created_at', 'views_count', 'helpful_count']
    ordering = ['-created_at']
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return KnowledgeBase.objects.none()
        
        queryset = KnowledgeBase.objects.filter(
            corporation=corporation,
            is_deleted=False
        )
        
        # If not admin, only show published and approved
        user = self.request.user
        if not user.is_superuser:
            from apps.accounts.models import UserCorporation
            user_corp = UserCorporation.objects.filter(
                user=user,
                corporation=corporation,
                is_admin=True,
                is_active=True
            ).first()
            
            if not user_corp or user_corp.role != 'admin':
                queryset = queryset.filter(is_published=True, is_approved=True)
        
        return queryset
    
    def perform_create(self, serializer):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            raise serializers.ValidationError('Corporação não encontrada.')
        
        knowledge = serializer.save(
            corporation=corporation,
            created_by=self.request.user
        )
        
        # Auto-approve if settings allow
        try:
            if not corporation.settings.require_approval_for_knowledge:
                knowledge.is_approved = True
                knowledge.approved_by = self.request.user
                knowledge.save()
        except:
            pass
        
        create_audit_log(
            user=self.request.user,
            corporation=corporation,
            action='Knowledge base article created',
            action_type='create',
            model_name='KnowledgeBase',
            content_object=knowledge,
            request=self.request
        )
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve knowledge base article"""
        knowledge = self.get_object()
        
        # Check permissions
        user = request.user
        if not user.is_superuser:
            from apps.accounts.models import UserCorporation
            user_corp = UserCorporation.objects.filter(
                user=user,
                corporation=knowledge.corporation,
                is_admin=True,
                is_active=True
            ).first()
            
            if not user_corp or user_corp.role != 'admin':
                return Response(
                    {'error': 'Você não tem permissão para aprovar artigos.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        knowledge.is_approved = True
        knowledge.approved_by = user
        knowledge.save()
        
        create_audit_log(
            user=user,
            corporation=knowledge.corporation,
            action='Knowledge base article approved',
            action_type='update',
            model_name='KnowledgeBase',
            content_object=knowledge,
            request=request
        )
        
        return Response(KnowledgeBaseSerializer(knowledge).data)
    
    @action(detail=True, methods=['post'])
    def publish(self, request, pk=None):
        """Publish knowledge base article"""
        knowledge = self.get_object()
        
        if not knowledge.is_approved:
            return Response(
                {'error': 'Artigo deve ser aprovado antes de ser publicado.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        knowledge.is_published = True
        knowledge.save()
        
        create_audit_log(
            user=request.user,
            corporation=knowledge.corporation,
            action='Knowledge base article published',
            action_type='update',
            model_name='KnowledgeBase',
            content_object=knowledge,
            request=request
        )
        
        return Response(KnowledgeBaseSerializer(knowledge).data)
    
    @action(detail=True, methods=['post'])
    def mark_helpful(self, request, pk=None):
        """Mark knowledge as helpful"""
        knowledge = self.get_object()
        knowledge.helpful_count += 1
        knowledge.save()
        return Response(KnowledgeBaseSerializer(knowledge).data)


class KnowledgeCategoryViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Categorias da Base de Conhecimento
    
    Permite gerenciar categorias dos artigos da base de conhecimento.
    """
    serializer_class = KnowledgeCategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return KnowledgeCategory.objects.none()
        return KnowledgeCategory.objects.filter(corporation=corporation, is_deleted=False)


class KnowledgeTagViewSet(viewsets.ModelViewSet):
    """
    ViewSet para Tags da Base de Conhecimento
    
    Permite gerenciar tags dos artigos da base de conhecimento.
    """
    serializer_class = KnowledgeTagSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return KnowledgeTag.objects.none()
        return KnowledgeTag.objects.filter(corporation=corporation, is_deleted=False)


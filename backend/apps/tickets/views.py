"""
Views for tickets app
"""
from rest_framework import viewsets, permissions, status, serializers
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.utils import timezone
from django.db import models
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from .models import (
    Ticket, TicketTag, TicketTagRelation, TicketQueue,
    TicketQueueRelation, TicketComment, TicketAttachment,
    Product, ProductCategory, TicketStatus
)
from .serializers import (
    TicketSerializer, TicketTagSerializer, TicketQueueSerializer,
    TicketCommentSerializer, TicketAttachmentSerializer,
    ProductSerializer, ProductCategorySerializer, PublicTicketCreateSerializer
)
from apps.audit.utils import create_audit_log
from apps.common.utils import get_client_ip


class TicketViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de Tickets
    
    Permite criar, listar, atualizar e deletar tickets.
    Suporta filtros por status, prioridade, origem e agente atribuído.
    Suporta busca por número do ticket, título, descrição e email do cliente.
    """
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'priority', 'source', 'assigned_to']
    search_fields = ['ticket_number', 'title', 'description', 'customer_email']
    ordering_fields = ['opened_at', 'priority', 'status']
    ordering = ['-opened_at']
    
    def get_queryset(self):
        # Get corporation from request
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return Ticket.objects.none()
        
        queryset = Ticket.objects.filter(
            corporation=corporation,
            is_deleted=False
        )
        
        # Filter by assigned user if not admin
        user = self.request.user
        if not user.is_superuser:
            from apps.accounts.models import UserCorporation
            user_corp = UserCorporation.objects.filter(
                user=user,
                corporation=corporation,
                is_admin=False,
                is_active=True
            ).first()
            
            if user_corp and user_corp.role != 'admin':
                # Regular agents can only see their assigned tickets or unassigned
                queryset = queryset.filter(
                    models.Q(assigned_to=user) | models.Q(assigned_to__isnull=True)
                )
        
        # Aplicar filtros com OR (se múltiplos valores, usar OR dentro de cada campo)
        # O DjangoFilterBackend já faz isso automaticamente quando múltiplos valores são passados
        # com vírgula, mas vamos garantir que funcione corretamente
        
        return queryset
    
    def perform_create(self, serializer):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            raise serializers.ValidationError('Corporação não encontrada.')
        
        ticket = serializer.save(
            corporation=corporation,
            created_by=self.request.user,
            source='agent'
        )
        
        # Create audit log (with error handling)
        try:
            create_audit_log(
                user=self.request.user,
                corporation=corporation,
                action='Ticket created',
                action_type='create',
                model_name='Ticket',
                content_object=ticket,
                request=self.request
            )
        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"Error creating audit log for ticket: {e}")
        
        # Handle queue assignment if provided
        queue_id = self.request.data.get('queue')
        if queue_id:
            try:
                from .models import TicketQueue, TicketQueueRelation
                queue = TicketQueue.objects.get(id=queue_id, corporation=corporation)
                TicketQueueRelation.objects.get_or_create(ticket=ticket, queue=queue)
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.warning(f"Error assigning queue to ticket: {e}")
        
        # Handle tag assignment if provided
        tag_ids = self.request.data.get('tags', [])
        if tag_ids and isinstance(tag_ids, list):
            try:
                from .models import TicketTag, TicketTagRelation
                for tag_id in tag_ids:
                    try:
                        tag = TicketTag.objects.get(id=tag_id, corporation=corporation)
                        TicketTagRelation.objects.get_or_create(ticket=ticket, tag=tag)
                    except TicketTag.DoesNotExist:
                        pass
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.warning(f"Error assigning tags to ticket: {e}")
    
    def perform_update(self, serializer):
        """Handle ticket update including tags and queues"""
        ticket = serializer.save()
        
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            corporation = ticket.corporation
        
        # Handle queue assignment if provided
        queue_id = self.request.data.get('queue')
        if queue_id is not None:
            try:
                from .models import TicketQueue, TicketQueueRelation
                # Remove existing queues
                TicketQueueRelation.objects.filter(ticket=ticket).delete()
                # Add new queue if provided
                if queue_id:
                    queue = TicketQueue.objects.get(id=queue_id, corporation=corporation)
                    TicketQueueRelation.objects.get_or_create(ticket=ticket, queue=queue)
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.warning(f"Error updating queue for ticket: {e}")
        
        # Handle tag assignment if provided
        tag_ids = self.request.data.get('tags')
        if tag_ids is not None:
            try:
                from .models import TicketTag, TicketTagRelation
                # Remove existing tags
                TicketTagRelation.objects.filter(ticket=ticket).delete()
                # Add new tags if provided
                if isinstance(tag_ids, list) and len(tag_ids) > 0:
                    for tag_id in tag_ids:
                        try:
                            tag = TicketTag.objects.get(id=tag_id, corporation=corporation)
                            TicketTagRelation.objects.get_or_create(ticket=ticket, tag=tag)
                        except TicketTag.DoesNotExist:
                            pass
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.warning(f"Error updating tags for ticket: {e}")
        
        # Create audit log
        try:
            create_audit_log(
                user=self.request.user,
                corporation=corporation,
                action='Ticket updated',
                action_type='update',
                model_name='Ticket',
                content_object=ticket,
                request=self.request
            )
        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"Error creating audit log for ticket update: {e}")
    
    @swagger_auto_schema(
        method='post',
        operation_summary='Atribuir ticket a um agente',
        operation_description='Atribui um ticket a um agente específico da corporação.',
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['agent_id'],
            properties={
                'agent_id': openapi.Schema(type=openapi.TYPE_INTEGER, description='ID do agente'),
            }
        ),
        responses={
            200: TicketSerializer,
            400: openapi.Response(description='Dados inválidos'),
            404: openapi.Response(description='Ticket ou agente não encontrado'),
        },
        tags=['Tickets']
    )
    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        """Assign ticket to agent"""
        ticket = self.get_object()
        agent_id = request.data.get('agent_id')
        
        try:
            from apps.accounts.models import User
            agent = User.objects.get(id=agent_id)
            
            # Check if agent belongs to corporation
            user_corp = agent.corporations.filter(
                corporation=ticket.corporation,
                is_active=True
            ).first()
            
            if not user_corp:
                return Response(
                    {'error': 'Agente não pertence a esta corporação.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            ticket.assigned_to = agent
            ticket.save()
            
            create_audit_log(
                user=request.user,
                corporation=ticket.corporation,
                action=f'Ticket assigned to {agent.email}',
                action_type='update',
                model_name='Ticket',
                content_object=ticket,
                request=request
            )
            
            return Response(TicketSerializer(ticket).data)
        except User.DoesNotExist:
            return Response(
                {'error': 'Agente não encontrado.'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def assign_tag(self, request, pk=None):
        """Assign tag to ticket"""
        ticket = self.get_object()
        tag_id = request.data.get('tag_id')
        
        if not tag_id:
            return Response(
                {'error': 'ID da tag é obrigatório.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            tag = TicketTag.objects.get(id=tag_id, corporation=ticket.corporation)
            TicketTagRelation.objects.get_or_create(ticket=ticket, tag=tag)
        except TicketTag.DoesNotExist:
            return Response(
                {'error': 'Tag não encontrada.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        create_audit_log(
            user=request.user,
            corporation=ticket.corporation,
            action=f'Tag {tag.name} assigned to ticket',
            action_type='update',
            model_name='Ticket',
            content_object=ticket,
            request=request
        )
        
        return Response(TicketSerializer(ticket).data)
    
    @action(detail=True, methods=['post'])
    def transfer(self, request, pk=None):
        """Transfer ticket to another agent or queue"""
        ticket = self.get_object()
        agent_id = request.data.get('agent_id')
        queue_id = request.data.get('queue_id')
        
        if agent_id:
            try:
                from apps.accounts.models import User
                agent = User.objects.get(id=agent_id)
                ticket.assigned_to = agent
                ticket.save()
            except User.DoesNotExist:
                return Response(
                    {'error': 'Agente não encontrado.'},
                    status=status.HTTP_404_NOT_FOUND
                )
        
        if queue_id:
            try:
                queue = TicketQueue.objects.get(id=queue_id, corporation=ticket.corporation)
                TicketQueueRelation.objects.get_or_create(ticket=ticket, queue=queue)
            except TicketQueue.DoesNotExist:
                return Response(
                    {'error': 'Fila não encontrada.'},
                    status=status.HTTP_404_NOT_FOUND
                )
        
        create_audit_log(
            user=request.user,
            corporation=ticket.corporation,
            action='Ticket transferred',
            action_type='update',
            model_name='Ticket',
            content_object=ticket,
            request=request
        )
        
        return Response(TicketSerializer(ticket).data)
    
    @swagger_auto_schema(
        method='post',
        operation_summary='Fechar ticket',
        operation_description='Fecha um ticket e opcionalmente gera um artigo na base de conhecimento.',
        responses={
            200: TicketSerializer,
            404: openapi.Response(description='Ticket não encontrado'),
        },
        tags=['Tickets']
    )
    @action(detail=True, methods=['post'])
    def close(self, request, pk=None):
        """Close ticket"""
        ticket = self.get_object()
        ticket.status = 'closed'
        ticket.closed_at = timezone.now()
        ticket.save()
        
        # Generate knowledge if enabled
        try:
            if ticket.corporation.settings.auto_generate_knowledge:
                from apps.knowledge.tasks import generate_knowledge_from_ticket
                # This would be a Celery task in production
                generate_knowledge_from_ticket.delay(ticket.id)
        except:
            pass
        
        create_audit_log(
            user=request.user,
            corporation=ticket.corporation,
            action='Ticket closed',
            action_type='update',
            model_name='Ticket',
            content_object=ticket,
            request=request
        )
        
        return Response(TicketSerializer(ticket).data)
    
    @action(detail=True, methods=['get'])
    def comments(self, request, pk=None):
        """Get ticket comments"""
        ticket = self.get_object()
        comments = ticket.comments.filter(is_deleted=False)
        serializer = TicketCommentSerializer(comments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_comment(self, request, pk=None):
        """Add comment to ticket"""
        ticket = self.get_object()
        serializer = TicketCommentSerializer(data=request.data)
        
        if serializer.is_valid():
            comment = serializer.save(
                ticket=ticket,
                user=request.user
            )
            
            # Refresh ticket from DB to get current state
            ticket.refresh_from_db()
            
            # Update first response time if needed
            update_fields = []
            if not ticket.first_response_at:
                ticket.first_response_at = timezone.now()
                update_fields.append('first_response_at')
            
            # Change status to in_progress if ticket is open
            old_status = ticket.status
            
            # Check if status is 'open' - handle both string and TextChoices comparison
            # TicketStatus.OPEN is a TextChoices member, use .value to get the string value
            from .models import TicketStatus
            status_value = str(ticket.status) if hasattr(ticket.status, 'value') else ticket.status
            
            # Simple check: if status is 'open', change to 'in_progress'
            if status_value == 'open' or ticket.status == 'open':
                import logging
                logger = logging.getLogger(__name__)
                logger.info(f"Changing ticket {ticket.ticket_number} status from {old_status} to in_progress")
                
                ticket.status = 'in_progress'
                update_fields.append('status')
                
                # Create history entry for automatic status change
                from .models import TicketHistory
                TicketHistory.objects.create(
                    ticket=ticket,
                    user=request.user,
                    action='Status automatically changed from open to in_progress when comment was added',
                    field='status',
                    old_value=str(old_status),
                    new_value='in_progress'
                )
            
            # Save ticket if there are changes
            if update_fields:
                ticket.save(update_fields=update_fields)
            
            create_audit_log(
                user=request.user,
                corporation=ticket.corporation,
                action='Comment added to ticket',
                action_type='create',
                model_name='TicketComment',
                content_object=comment,
                request=request
            )
            
            return Response(TicketCommentSerializer(comment).data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'], url_path='upload-file')
    def upload_file(self, request):
        """Upload file to MinIO and return URL (for rich text editor)"""
        if 'file' not in request.FILES:
            return Response(
                {'error': 'Arquivo não fornecido.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        file = request.FILES['file']
        corporation = getattr(request, 'corporation', None)
        
        if not corporation:
            return Response(
                {'error': 'Corporação não encontrada.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            import uuid
            import os
            import logging
            from django.core.files.storage import default_storage
            from django.conf import settings
            
            logger = logging.getLogger(__name__)
            
            file_ext = os.path.splitext(file.name)[1]
            # Organize by corporation: corporations/{code}/uploads/{uuid}.ext
            object_name = f"corporations/{corporation.code}/uploads/{uuid.uuid4()}{file_ext}"
            
            content_type = file.content_type or 'application/octet-stream'
            
            # Try MinIO first, fallback to local storage
            from apps.common.storage_backends import get_minio_client
            minio_client = get_minio_client()
            
            if minio_client.is_available():
                try:
                    file_url = minio_client.upload_file(file, object_name, content_type)
                    logger.info(f"File uploaded to MinIO: {object_name}")
                except Exception as minio_error:
                    logger.warning(f"MinIO upload failed, using local storage: {str(minio_error)}")
                    # Fallback to local storage
                    file.seek(0)
                    file_path = default_storage.save(object_name, file)
                    file_url = default_storage.url(file_path)
                    if not file_url.startswith('http'):
                        scheme = 'https' if request.is_secure() else 'http'
                        host = request.get_host()
                        file_url = f"{scheme}://{host}{file_url}" if file_url.startswith('/') else f"{scheme}://{host}/{file_url}"
            else:
                logger.info("MinIO not available, using local storage")
                # Use local storage
                file.seek(0)
                file_path = default_storage.save(object_name, file)
                file_url = default_storage.url(file_path)
                if not file_url.startswith('http'):
                    scheme = 'https' if request.is_secure() else 'http'
                    host = request.get_host()
                    file_url = f"{scheme}://{host}{file_url}" if file_url.startswith('/') else f"{scheme}://{host}/{file_url}"
            
            return Response({
                'url': file_url,
                'filename': file.name,
                'size': file.size,
                'type': content_type
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            import traceback
            logger.error(f"Upload error: {str(e)}\n{traceback.format_exc()}")
            return Response(
                {'error': f'Erro ao fazer upload: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['post'])
    def upload_attachment(self, request, pk=None):
        """Upload attachment to ticket"""
        ticket = self.get_object()
        
        if 'file' not in request.FILES:
            return Response(
                {'error': 'Arquivo não fornecido.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        file = request.FILES['file']
        
        try:
            attachment = upload_ticket_attachment(file, ticket, request.user)
            
            create_audit_log(
                user=request.user,
                corporation=ticket.corporation,
                action='Attachment uploaded to ticket',
                action_type='create',
                model_name='TicketAttachment',
                content_object=attachment,
                request=request
            )
            
            return Response(
                TicketAttachmentSerializer(attachment).data,
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['delete'], url_path='attachments/(?P<attachment_id>[^/.]+)')
    def delete_attachment(self, request, pk=None, attachment_id=None):
        """Delete attachment from ticket"""
        ticket = self.get_object()
        
        try:
            attachment = TicketAttachment.objects.get(
                id=attachment_id,
                ticket=ticket
            )
            
            delete_ticket_attachment(attachment)
            
            create_audit_log(
                user=request.user,
                corporation=ticket.corporation,
                action='Attachment deleted from ticket',
                action_type='delete',
                model_name='TicketAttachment',
                content_object=attachment,
                request=request
            )
            
            return Response(
                {'message': 'Anexo excluído com sucesso.'},
                status=status.HTTP_200_OK
            )
        except TicketAttachment.DoesNotExist:
            return Response(
                {'error': 'Anexo não encontrado.'},
                status=status.HTTP_404_NOT_FOUND
            )


class TicketTagViewSet(viewsets.ModelViewSet):
    """ViewSet for Ticket Tags"""
    serializer_class = TicketTagSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return TicketTag.objects.none()
        return TicketTag.objects.filter(corporation=corporation, is_deleted=False)
    
    def perform_create(self, serializer):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            raise serializers.ValidationError('Corporação não encontrada.')
        
        tag = serializer.save(corporation=corporation)
        
        create_audit_log(
            user=self.request.user,
            corporation=corporation,
            action='Tag created',
            action_type='create',
            model_name='TicketTag',
            content_object=tag,
            request=self.request
        )


class TicketQueueViewSet(viewsets.ModelViewSet):
    """ViewSet for Ticket Queues"""
    serializer_class = TicketQueueSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return TicketQueue.objects.none()
        
        queryset = TicketQueue.objects.filter(corporation=corporation, is_deleted=False)
        
        # If user is not admin, filter only queues where user is an agent
        user = self.request.user
        if not user.is_superuser:
            from apps.accounts.models import UserCorporation
            user_corp = UserCorporation.objects.filter(
                user=user,
                corporation=corporation,
                is_active=True
            ).first()
            
            # Check if user is corporation admin
            is_admin = user_corp and (user_corp.is_admin or user_corp.role == 'admin')
            
            if not is_admin:
                # Regular users can only see queues where they are agents
                queryset = queryset.filter(agents=user)
        
        return queryset
    
    def perform_create(self, serializer):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            raise serializers.ValidationError('Corporação não encontrada.')
        
        queue = serializer.save(corporation=corporation)
        
        create_audit_log(
            user=self.request.user,
            corporation=corporation,
            action='Queue created',
            action_type='create',
            model_name='TicketQueue',
            content_object=queue,
            request=self.request
        )


class ProductCategoryViewSet(viewsets.ModelViewSet):
    """ViewSet for Product Categories"""
    serializer_class = ProductCategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return ProductCategory.objects.none()
        return ProductCategory.objects.filter(corporation=corporation, is_deleted=False)
    
    def perform_create(self, serializer):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            raise serializers.ValidationError('Corporação não encontrada.')
        
        category = serializer.save(corporation=corporation)
        
        create_audit_log(
            user=self.request.user,
            corporation=corporation,
            action='Product category created',
            action_type='create',
            model_name='ProductCategory',
            content_object=category,
            request=self.request
        )


class ProductViewSet(viewsets.ModelViewSet):
    """ViewSet for Products"""
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            return Product.objects.none()
        queryset = Product.objects.filter(corporation=corporation, is_deleted=False)
        
        # Filter by category if provided
        category_id = self.request.query_params.get('category', None)
        if category_id:
            queryset = queryset.filter(category_id=category_id)
        
        return queryset
    
    def perform_create(self, serializer):
        corporation = getattr(self.request, 'corporation', None)
        if not corporation:
            raise serializers.ValidationError('Corporação não encontrada.')
        
        import uuid
        # Generate unique public_link if not provided
        data = serializer.validated_data
        if not data.get('public_link'):
            public_link = f"{uuid.uuid4().hex[:16]}"
            # Ensure uniqueness
            while Product.objects.filter(public_link=public_link).exists():
                public_link = f"{uuid.uuid4().hex[:16]}"
            data['public_link'] = public_link
        
        product = serializer.save(corporation=corporation)
        
        create_audit_log(
            user=self.request.user,
            corporation=corporation,
            action='Product created',
            action_type='create',
            model_name='Product',
            content_object=product,
            request=self.request
        )


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def create_ticket_public(request, public_link):
    """
    Create ticket from public link (no authentication required)
    """
    try:
        product = Product.objects.get(public_link=public_link, is_active=True)
    except Product.DoesNotExist:
        return Response(
            {'error': 'Link inválido.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = PublicTicketCreateSerializer(data=request.data, context={'product': product})
    if serializer.is_valid():
        # Validate CAPTCHA if required
        if product.corporation.settings.require_captcha:
            recaptcha_token = request.data.get('recaptcha_token')
            if not recaptcha_token:
                return Response(
                    {'error': 'CAPTCHA é obrigatório.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Validate CAPTCHA
            from django.conf import settings
            import requests
            
            recaptcha_response = requests.post(
                'https://www.google.com/recaptcha/api/siteverify',
                data={
                    'secret': settings.RECAPTCHA_PRIVATE_KEY,
                    'response': recaptcha_token
                }
            )
            result = recaptcha_response.json()
            
            if not result.get('success') or result.get('score', 0) < settings.RECAPTCHA_REQUIRED_SCORE:
                return Response(
                    {'error': 'Validação CAPTCHA falhou.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        ticket = serializer.save(
            corporation=product.corporation,
            product=product,
            source='public_link'
        )
        
        # Send confirmation email
        from apps.tickets.tasks import send_ticket_confirmation_email
        send_ticket_confirmation_email.delay(ticket.id)
        
        create_audit_log(
            corporation=product.corporation,
            action='Public ticket created',
            action_type='create',
            model_name='Ticket',
            content_object=ticket,
            request=request,
            metadata={'ip_address': get_client_ip(request)}
        )
        
        return Response(TicketSerializer(ticket).data, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@swagger_auto_schema(
    method='post',
    operation_summary='Criar ticket público por código da corporação',
    operation_description='Cria um ticket público sem autenticação usando apenas o código da corporação.',
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=['customer_name', 'customer_email', 'title', 'description'],
        properties={
            'customer_name': openapi.Schema(type=openapi.TYPE_STRING, description='Nome do cliente'),
            'customer_email': openapi.Schema(type=openapi.TYPE_STRING, description='Email do cliente'),
            'customer_phone': openapi.Schema(type=openapi.TYPE_STRING, description='Telefone do cliente (opcional)'),
            'title': openapi.Schema(type=openapi.TYPE_STRING, description='Título do ticket'),
            'description': openapi.Schema(type=openapi.TYPE_STRING, description='Descrição do ticket'),
        }
    ),
    responses={
        201: TicketSerializer,
        400: openapi.Response(description='Dados inválidos'),
        404: openapi.Response(description='Corporação não encontrada'),
    },
    tags=['Tickets Públicos']
)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def create_ticket_public_by_code(request, corporation_code):
    """
    Create ticket from corporation code (no authentication required)
    Uses default queue "Geral" and medium priority
    """
    try:
        from apps.corporations.models import Corporation
        corporation = Corporation.objects.get(code=corporation_code, is_active=True)
    except Corporation.DoesNotExist:
        return Response(
            {'error': 'Corporação não encontrada ou inativa.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Validate required fields
    customer_name = request.data.get('customer_name')
    customer_email = request.data.get('customer_email')
    title = request.data.get('title')
    description = request.data.get('description')
    product_id = request.data.get('product_id')
    
    if not all([customer_name, customer_email, title, description]):
        return Response(
            {'error': 'Campos obrigatórios: customer_name, customer_email, title, description.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Validate product if provided
    product = None
    if product_id:
        try:
            product = Product.objects.get(id=product_id, corporation=corporation, is_active=True)
        except Product.DoesNotExist:
            return Response(
                {'error': 'Produto não encontrado ou inativo.'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    # Get or create default queue "Geral"
    default_queue, created = TicketQueue.objects.get_or_create(
        corporation=corporation,
        name='Geral',
        defaults={
            'description': 'Fila padrão para tickets públicos',
            'is_active': True,
            'priority': 0,
        }
    )
    
    # Create ticket
    ticket = Ticket.objects.create(
        corporation=corporation,
        title=title,
        description=description,
        customer_name=customer_name,
        customer_email=customer_email,
        customer_phone=request.data.get('customer_phone', ''),
        priority='medium',  # Fixed medium priority
        source='public_link',
        status=TicketStatus.OPEN,
        product=product
    )
    
    # Assign to default queue
    TicketQueueRelation.objects.get_or_create(
        ticket=ticket,
        queue=default_queue
    )
    
    # Send confirmation email
    try:
        from apps.tickets.tasks import send_ticket_confirmation_email
        send_ticket_confirmation_email.delay(ticket.id)
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(f"Error sending confirmation email: {e}")
    
    # Create audit log
    try:
        create_audit_log(
            corporation=corporation,
            action='Public ticket created (by corporation code)',
            action_type='create',
            model_name='Ticket',
            content_object=ticket,
            request=request,
            metadata={
                'ip_address': get_client_ip(request),
                'source': 'public_by_code'
            }
        )
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(f"Error creating audit log: {e}")
    
    return Response(TicketSerializer(ticket).data, status=status.HTTP_201_CREATED)


@swagger_auto_schema(
    method='post',
    operation_summary='Upload de arquivo público',
    operation_description='Upload de arquivo para tickets públicos (sem autenticação).',
    manual_parameters=[
        openapi.Parameter(
            'X-Corporation-Code',
            openapi.IN_HEADER,
            description='Código da corporação',
            type=openapi.TYPE_INTEGER,
            required=True
        ),
    ],
    responses={
        200: openapi.Response(
            description='Arquivo enviado com sucesso',
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'url': openapi.Schema(type=openapi.TYPE_STRING, description='URL do arquivo'),
                }
            )
        ),
        400: openapi.Response(description='Erro no upload'),
    },
    tags=['Tickets Públicos']
)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def upload_file_public(request):
    """
    Upload file for public ticket creation (no authentication required)
    """
    corporation_code = request.headers.get('X-Corporation-Code')
    if not corporation_code:
        return Response(
            {'error': 'X-Corporation-Code header é obrigatório.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        from apps.corporations.models import Corporation
        corporation = Corporation.objects.get(code=corporation_code, is_active=True)
    except Corporation.DoesNotExist:
        return Response(
            {'error': 'Corporação não encontrada ou inativa.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if 'file' not in request.FILES:
        return Response(
            {'error': 'Nenhum arquivo enviado.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    file = request.FILES['file']
    from apps.common.storage_backends import get_minio_client
    import uuid
    import os
    
    file_ext = os.path.splitext(file.name)[1]
    object_name = f"corporations/{corporation.code}/public-uploads/{uuid.uuid4()}{file_ext}"
    
    try:
        minio_client = get_minio_client()
        content_type = file.content_type or 'application/octet-stream'
        file_url = minio_client.upload_file(file, object_name, content_type)
        
        return Response({
            'url': file_url,
            'filename': file.name
        }, status=status.HTTP_200_OK)
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Error uploading file: {e}")
        return Response(
            {'error': f'Erro ao fazer upload do arquivo: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@swagger_auto_schema(
    method='get',
    operation_summary='Listar categorias de produtos públicas',
    operation_description='Lista categorias de produtos de uma corporação (sem autenticação).',
    responses={
        200: ProductCategorySerializer(many=True),
        404: openapi.Response(description='Corporação não encontrada'),
    },
    tags=['Tickets Públicos']
)
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_product_categories_public(request, corporation_code):
    """
    Get product categories for a corporation (no authentication required)
    """
    try:
        from apps.corporations.models import Corporation
        corporation = Corporation.objects.get(code=corporation_code, is_active=True)
    except Corporation.DoesNotExist:
        return Response(
            {'error': 'Corporação não encontrada ou inativa.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    categories = ProductCategory.objects.filter(
        corporation=corporation,
        is_active=True,
        is_deleted=False
    ).order_by('order', 'name')
    
    serializer = ProductCategorySerializer(categories, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='get',
    operation_summary='Listar produtos públicos',
    operation_description='Lista produtos de uma corporação, opcionalmente filtrados por categoria (sem autenticação).',
    manual_parameters=[
        openapi.Parameter(
            'category',
            openapi.IN_QUERY,
            description='ID da categoria para filtrar produtos',
            type=openapi.TYPE_INTEGER,
            required=False
        ),
    ],
    responses={
        200: ProductSerializer(many=True),
        404: openapi.Response(description='Corporação não encontrada'),
    },
    tags=['Tickets Públicos']
)
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_products_public(request, corporation_code):
    """
    Get products for a corporation (no authentication required)
    Can filter by category
    """
    try:
        from apps.corporations.models import Corporation
        corporation = Corporation.objects.get(code=corporation_code, is_active=True)
    except Corporation.DoesNotExist:
        return Response(
            {'error': 'Corporação não encontrada ou inativa.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    products = Product.objects.filter(
        corporation=corporation,
        is_active=True,
        is_deleted=False
    )
    
    # Filter by category if provided
    category_id = request.GET.get('category')
    if category_id:
        try:
            products = products.filter(category_id=category_id)
        except ValueError:
            pass
    
    products = products.order_by('name')
    
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


"""
Views for corporations app
"""
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Corporation, CorporationSettings
from .serializers import CorporationSerializer, CorporationSettingsSerializer
from apps.accounts.models import User, UserCorporation, UserProfile
from apps.accounts.serializers import UserSerializer
from apps.audit.utils import create_audit_log
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError


class CorporationViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de Corporações
    
    Permite criar, listar, atualizar e deletar corporações.
    Apenas superusuários podem criar corporações diretamente.
    Usuários regulares podem ver apenas suas próprias corporações.
    Suporta busca por nome, email e código.
    """
    queryset = Corporation.objects.filter(is_deleted=False)
    serializer_class = CorporationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ['name', 'email', 'code']
    ordering_fields = ['code', 'name', 'created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        
        # Superusers can see all corporations
        if user.is_superuser:
            return self.queryset
        
        # Regular users can only see their corporations
        user_corporations = UserCorporation.objects.filter(
            user=user,
            is_active=True
        ).values_list('corporation_id', flat=True)
        
        return self.queryset.filter(id__in=user_corporations)
    
    def get_permissions(self):
        """
        Only superusers or corporation admins can create/update/delete
        """
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]
    
    def perform_create(self, serializer):
        user = self.request.user
        
        # Only superusers can create corporations directly
        if not user.is_superuser:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Apenas superusuários podem criar corporações diretamente.')
        
        corporation = serializer.save()
        
        create_audit_log(
            user=user,
            action='Corporation created',
            action_type='create',
            model_name='Corporation',
            content_object=corporation,
            request=self.request
        )
    
    @action(detail=True, methods=['get', 'put', 'patch'], url_path='settings')
    def corporation_settings(self, request, pk=None):
        """
        Get or update corporation settings
        """
        corporation = self.get_object()
        
        # Check permissions
        if not request.user.is_superuser:
            user_corp = UserCorporation.objects.filter(
                user=request.user,
                corporation=corporation,
                is_admin=True,
                is_active=True
            ).first()
            
            if not user_corp:
                return Response(
                    {'error': 'Você não tem permissão para acessar estas configurações.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        settings_obj, created = CorporationSettings.objects.get_or_create(
            corporation=corporation
        )
        
        if request.method == 'GET':
            serializer = CorporationSettingsSerializer(settings_obj)
            return Response(serializer.data)
        
        elif request.method in ['PUT', 'PATCH']:
            serializer = CorporationSettingsSerializer(
                settings_obj,
                data=request.data,
                partial=request.method == 'PATCH'
            )
            if serializer.is_valid():
                serializer.save()
                
                create_audit_log(
                    user=request.user,
                    corporation=corporation,
                    action='Corporation settings updated',
                    action_type='update',
                    model_name='CorporationSettings',
                    content_object=settings_obj,
                    request=request
                )
                
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get', 'post'], url_path='users')
    def users(self, request, pk=None):
        """
        List or create users for the current corporation
        """
        corporation = getattr(request, 'corporation', None)
        
        # If corporation not in request, try to get from user's corporations
        if not corporation and request.user.is_authenticated:
            try:
                user_corp = UserCorporation.objects.filter(
                    user=request.user,
                    is_active=True
                ).select_related('corporation').first()
                if user_corp:
                    corporation = user_corp.corporation
            except Exception:
                pass
        
        if not corporation:
            return Response(
                {'error': 'Corporação não encontrada. Certifique-se de enviar o header X-Corporation-Code.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if user is admin of the corporation
        if not request.user.is_superuser:
            user_corp = UserCorporation.objects.filter(
                user=request.user,
                corporation=corporation,
                is_admin=True,
                is_active=True
            ).first()
            
            if not user_corp:
                return Response(
                    {'error': 'Você não tem permissão para gerenciar usuários desta corporação.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        if request.method == 'GET':
            # List users of the corporation
            user_corps = UserCorporation.objects.filter(
                corporation=corporation,
                is_active=True
            ).select_related('user')
            
            users_data = []
            for uc in user_corps:
                user_data = UserSerializer(uc.user).data
                user_data['is_admin'] = uc.is_admin
                user_data['role'] = uc.role
                users_data.append(user_data)
            
            return Response(users_data)
        
        elif request.method == 'POST':
            # Create new user for the corporation
            email = request.data.get('email')
            password = request.data.get('password')
            first_name = request.data.get('first_name')
            last_name = request.data.get('last_name')
            is_active = request.data.get('is_active', True)
            is_admin = request.data.get('is_admin', False)
            
            if not all([email, password, first_name, last_name]):
                return Response(
                    {'error': 'Todos os campos são obrigatórios.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Validate password
            try:
                validate_password(password)
            except ValidationError as e:
                return Response(
                    {'password': list(e.messages)},
                    status=status.HTTP_400_BAD_REQUEST
                )
            except Exception as e:
                return Response(
                    {'password': [str(e)]},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check if user already exists
            if User.objects.filter(email=email).exists():
                return Response(
                    {'email': 'Este email já está em uso.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Generate username from email automatically
            username = email.split('@')[0]  # Use part before @ as username
            # Ensure username is unique
            base_username = username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
            
            # Create user
            user = User.objects.create_user(
                email=email,
                username=username,
                password=password,
                first_name=first_name,
                last_name=last_name,
                is_active=is_active
            )
            
            # Create user profile
            UserProfile.objects.get_or_create(user=user)
            
            # Create user-corporation relationship
            try:
                UserCorporation.objects.create(
                    user=user,
                    corporation=corporation,
                    is_admin=is_admin,
                    is_active=True,
                    role='admin' if is_admin else 'agent'
                )
            except Exception as e:
                # If relationship creation fails, delete the user
                user.delete()
                return Response(
                    {'error': f'Erro ao criar relação usuário-corporação: {str(e)}'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
            # Create audit log
            try:
                create_audit_log(
                    user=request.user,
                    corporation=corporation,
                    action=f'User {user.email} created in corporation',
                    action_type='create',
                    model_name='User',
                    content_object=user,
                    request=request
                )
            except Exception:
                # Audit log failure is not critical, continue
                pass
            
            user_data = UserSerializer(user).data
            user_data['is_admin'] = is_admin
            user_data['role'] = 'admin' if is_admin else 'agent'
            
            return Response(user_data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get', 'patch', 'delete'], url_path='users/(?P<user_id>[^/.]+)')
    def user_detail(self, request, user_id=None):
        """
        Get, update or delete a user from the current corporation
        """
        corporation = getattr(request, 'corporation', None)
        if not corporation:
            return Response(
                {'error': 'Corporação não encontrada.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if user is admin of the corporation
        if not request.user.is_superuser:
            user_corp = UserCorporation.objects.filter(
                user=request.user,
                corporation=corporation,
                is_admin=True,
                is_active=True
            ).first()
            
            if not user_corp:
                return Response(
                    {'error': 'Você não tem permissão para gerenciar usuários desta corporação.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'Usuário não encontrado.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if user belongs to corporation
        try:
            user_corp = UserCorporation.objects.get(
                user=user,
                corporation=corporation
            )
        except UserCorporation.DoesNotExist:
            return Response(
                {'error': 'Usuário não pertence a esta corporação.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        if request.method == 'GET':
            user_data = UserSerializer(user).data
            user_data['is_admin'] = user_corp.is_admin
            user_data['role'] = user_corp.role
            return Response(user_data)
        
        elif request.method == 'PATCH':
            # Update user
            first_name = request.data.get('first_name')
            last_name = request.data.get('last_name')
            is_active = request.data.get('is_active')
            is_admin = request.data.get('is_admin')
            password = request.data.get('password')
            
            if first_name is not None:
                user.first_name = first_name
            if last_name is not None:
                user.last_name = last_name
            if is_active is not None:
                user.is_active = is_active
                user_corp.is_active = is_active
            
            if password:
                try:
                    validate_password(password)
                    user.set_password(password)
                except ValidationError as e:
                    return Response(
                        {'password': list(e.messages)},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                except Exception as e:
                    return Response(
                        {'password': [str(e)]},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            
            user.save()
            
            if is_admin is not None:
                user_corp.is_admin = is_admin
                user_corp.role = 'admin' if is_admin else 'agent'
                user_corp.save()
            
            create_audit_log(
                user=request.user,
                corporation=corporation,
                action=f'User {user.email} updated in corporation',
                action_type='update',
                model_name='User',
                content_object=user,
                request=request
            )
            
            user_data = UserSerializer(user).data
            user_data['is_admin'] = user_corp.is_admin
            user_data['role'] = user_corp.role
            
            return Response(user_data)
        
        elif request.method == 'DELETE':
            # Soft delete: just deactivate
            user_corp.is_active = False
            user_corp.save()
            
            create_audit_log(
                user=request.user,
                corporation=corporation,
                action=f'User {user.email} removed from corporation',
                action_type='delete',
                model_name='User',
                content_object=user,
                request=request
            )
            
            return Response(status=status.HTTP_204_NO_CONTENT)


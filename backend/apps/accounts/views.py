"""
Views for accounts app
"""
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from django.utils.crypto import get_random_string
from django.core.mail import send_mail
from django.conf import settings
from django_otp import devices_for_user
from django_otp.plugins.otp_totp.models import TOTPDevice
from qrcode import QRCode
import io
import base64
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from .models import User, UserProfile
from .serializers import (
    UserSerializer, UserRegistrationSerializer, LoginSerializer,
    PasswordResetRequestSerializer, PasswordResetConfirmSerializer,
    Enable2FASerializer, Verify2FASerializer
)
from apps.audit.utils import create_audit_log


@swagger_auto_schema(
    method='post',
    operation_summary='Registrar nova corporação e usuário administrador',
    operation_description='Cria uma nova corporação e um usuário administrador associado. Retorna tokens JWT para autenticação.',
    request_body=UserRegistrationSerializer,
    responses={
        201: openapi.Response(
            description='Registro realizado com sucesso',
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'user': openapi.Schema(type=openapi.TYPE_OBJECT, description='Dados do usuário criado'),
                    'tokens': openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'access': openapi.Schema(type=openapi.TYPE_STRING, description='Token de acesso JWT'),
                            'refresh': openapi.Schema(type=openapi.TYPE_STRING, description='Token de refresh JWT'),
                        }
                    ),
                    'corporation': openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'code': openapi.Schema(type=openapi.TYPE_INTEGER, description='Código da corporação'),
                            'name': openapi.Schema(type=openapi.TYPE_STRING, description='Nome da corporação'),
                        }
                    ),
                }
            )
        ),
        400: openapi.Response(description='Dados inválidos'),
    },
    tags=['Autenticação']
)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    """
    Register new corporation and admin user
    """
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        
        # Get corporation from user
        from apps.accounts.models import UserCorporation
        user_corp = UserCorporation.objects.filter(user=user, is_admin=True).first()
        corporation = user_corp.corporation if user_corp else None
        
        # Create audit log
        create_audit_log(
            user=user,
            action='Corporation and admin user created',
            action_type='create',
            model_name='User',
            content_object=user,
            request=request
        )
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        response_data = {
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }
        
        # Add corporation info if available
        if corporation:
            response_data['corporation'] = {
                'code': corporation.code,
                'name': corporation.name
            }
        
        return Response(response_data, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@swagger_auto_schema(
    method='post',
    operation_summary='Login de usuário',
    operation_description='Autentica um usuário e retorna tokens JWT. Requer email, senha e código da corporação.',
    request_body=LoginSerializer,
    responses={
        200: openapi.Response(
            description='Login realizado com sucesso',
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'user': openapi.Schema(type=openapi.TYPE_OBJECT, description='Dados do usuário'),
                    'corporation': openapi.Schema(type=openapi.TYPE_OBJECT, description='Dados da corporação'),
                    'tokens': openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'access': openapi.Schema(type=openapi.TYPE_STRING, description='Token de acesso JWT'),
                            'refresh': openapi.Schema(type=openapi.TYPE_STRING, description='Token de refresh JWT'),
                        }
                    ),
                }
            )
        ),
        400: openapi.Response(description='Credenciais inválidas'),
    },
    tags=['Autenticação']
)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login(request):
    """
    User login
    """
    import logging
    logger = logging.getLogger(__name__)
    
    try:
        logger.info(f"Login attempt: email={request.data.get('email')}, corporation_code={request.data.get('corporation_code')}")
        
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.validated_data['user']
            corporation = serializer.validated_data['corporation']
            
            logger.info(f"Login valid - user: {user.email}, corporation: {corporation.code}")
            
            # Update last login
            user.last_login = timezone.now()
            user.save(update_fields=['last_login'])
            
            logger.info("Last login updated")
            
            # Create audit log (try/catch to avoid blocking login)
            try:
                create_audit_log(
                    user=user,
                    corporation=corporation,
                    action='User login',
                    action_type='login',
                    model_name='User',
                    content_object=user,
                    request=request
                )
                logger.info("Audit log created")
            except Exception as audit_error:
                logger.error(f"Error creating audit log: {audit_error}", exc_info=True)
                # Continue even if audit log fails
            
            # Generate tokens
            logger.info("Generating tokens...")
            refresh = RefreshToken.for_user(user)
            logger.info("Tokens generated")
            
            # Serialize user data (with error handling)
            try:
                user_data = UserSerializer(user).data
                logger.info("User data serialized successfully")
            except Exception as serialization_error:
                logger.error(f"Error serializing user data: {serialization_error}", exc_info=True)
                # Fallback: return basic user data
                user_data = {
                    'id': user.id,
                    'email': user.email,
                    'username': user.username,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'is_active': user.is_active,
                    'is_superuser': user.is_superuser,
                    'is_staff': user.is_staff,
                }
            
            response_data = {
                'user': user_data,
                'corporation': {
                    'code': corporation.code,
                    'name': corporation.name
                },
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }
            
            logger.info("Returning response")
            return Response(response_data, status=status.HTTP_200_OK)
        else:
            logger.warning(f"Login validation failed: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Login error: {e}", exc_info=True)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def login_public(request, corporation_code):
    """
    Public login with corporation code in URL
    GET: Returns corporation info
    POST: Login with email and password (corporation code from URL)
    """
    from apps.corporations.models import Corporation
    
    try:
        corporation = Corporation.objects.get(code=corporation_code, is_active=True)
    except Corporation.DoesNotExist:
        return Response(
            {'error': 'Corporação não encontrada ou inativa.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        # Return corporation info for frontend
        return Response({
            'corporation': {
                'code': corporation.code,
                'name': corporation.name,
                'email': corporation.email,
            }
        }, status=status.HTTP_200_OK)
    
    # POST: Login
    login_data = request.data.copy()
    login_data['corporation_code'] = corporation_code
    
    serializer = LoginSerializer(data=login_data, context={'request': request})
    if serializer.is_valid():
        user = serializer.validated_data['user']
        corporation = serializer.validated_data['corporation']
        
        # Update last login
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])
        
        # Create audit log
        create_audit_log(
            user=user,
            corporation=corporation,
            action='User login (public link)',
            action_type='login',
            model_name='User',
            content_object=user,
            request=request
        )
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'corporation': {
                'code': corporation.code,
                'name': corporation.name
            },
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout(request):
    """
    User logout
    """
    try:
        refresh_token = request.data.get('refresh')
        token = RefreshToken(refresh_token)
        token.blacklist()
        
        create_audit_log(
            user=request.user,
            action='User logout',
            action_type='logout',
            model_name='User',
            content_object=request.user,
            request=request
        )
        
        return Response({'message': 'Logout realizado com sucesso.'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@swagger_auto_schema(
    method='get',
    operation_summary='Obter perfil do usuário atual',
    operation_description='Retorna os dados do perfil do usuário autenticado.',
    responses={
        200: UserSerializer,
        401: openapi.Response(description='Não autenticado'),
    },
    security=[{'Bearer': []}],
    tags=['Autenticação']
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def profile(request):
    """
    Get current user profile
    """
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@swagger_auto_schema(
    method='put',
    operation_summary='Atualizar perfil do usuário',
    operation_description='Atualiza os dados do perfil do usuário autenticado. Use PUT para atualização completa ou PATCH para parcial.',
    request_body=UserSerializer,
    responses={
        200: UserSerializer,
        400: openapi.Response(description='Dados inválidos'),
        401: openapi.Response(description='Não autenticado'),
    },
    security=[{'Bearer': []}],
    tags=['Autenticação']
)
@swagger_auto_schema(
    method='patch',
    operation_summary='Atualizar perfil do usuário (parcial)',
    operation_description='Atualiza parcialmente os dados do perfil do usuário autenticado.',
    request_body=UserSerializer,
    responses={
        200: UserSerializer,
        400: openapi.Response(description='Dados inválidos'),
        401: openapi.Response(description='Não autenticado'),
    },
    security=[{'Bearer': []}],
    tags=['Autenticação']
)
@api_view(['PUT', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_profile(request):
    """
    Update current user profile
    """
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        
        create_audit_log(
            user=request.user,
            action='Profile updated',
            action_type='update',
            model_name='User',
            content_object=request.user,
            request=request
        )
        
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def password_reset_request(request):
    """
    Request password reset
    """
    serializer = PasswordResetRequestSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data.get('user')
        
        if user:
            # Generate reset token
            token = get_random_string(64)
            user.password_reset_token = token
            user.password_reset_expires = timezone.now() + timezone.timedelta(hours=1)
            user.save()
            
            # Send email
            reset_url = f"{request.scheme}://{request.get_host()}/reset-password?token={token}"
            send_mail(
                subject='Recuperação de Senha',
                message=f'Clique no link para redefinir sua senha: {reset_url}',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )
        
        # Always return success (don't reveal if user exists)
        return Response({
            'message': 'Se o email existir, um link de recuperação foi enviado.'
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def password_reset_confirm(request):
    """
    Confirm password reset
    """
    serializer = PasswordResetConfirmSerializer(data=request.data)
    if serializer.is_valid():
        token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']
        
        try:
            user = User.objects.get(
                password_reset_token=token,
                password_reset_expires__gt=timezone.now()
            )
            user.set_password(new_password)
            user.password_reset_token = None
            user.password_reset_expires = None
            user.save()
            
            create_audit_log(
                user=user,
                action='Password reset',
                action_type='update',
                model_name='User',
                content_object=user,
                request=request
            )
            
            return Response({'message': 'Senha redefinida com sucesso.'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response(
                {'error': 'Token inválido ou expirado.'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@swagger_auto_schema(
    method='post',
    operation_summary='Alterar senha do usuário',
    operation_description='Altera a senha do usuário autenticado. Requer a senha atual.',
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=['current_password', 'new_password'],
        properties={
            'current_password': openapi.Schema(type=openapi.TYPE_STRING, description='Senha atual'),
            'new_password': openapi.Schema(type=openapi.TYPE_STRING, description='Nova senha'),
        }
    ),
    responses={
        200: openapi.Response(description='Senha alterada com sucesso'),
        400: openapi.Response(description='Dados inválidos'),
        401: openapi.Response(description='Não autenticado'),
    },
    security=[{'Bearer': []}],
    tags=['Autenticação']
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def password_change(request):
    """
    Change user password
    """
    current_password = request.data.get('current_password')
    new_password = request.data.get('new_password')
    
    if not current_password or not new_password:
        return Response(
            {'error': 'Senha atual e nova senha são obrigatórias.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Verify current password
    if not request.user.check_password(current_password):
        return Response(
            {'error': 'Senha atual incorreta.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Validate new password
    try:
        from django.contrib.auth.password_validation import validate_password
        validate_password(new_password, request.user)
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Set new password
    request.user.set_password(new_password)
    request.user.save()
    
    create_audit_log(
        user=request.user,
        action='Password changed',
        action_type='update',
        model_name='User',
        content_object=request.user,
        request=request
    )
    
    return Response({'message': 'Senha alterada com sucesso.'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def enable_2fa(request):
    """
    Enable 2FA and return QR code
    """
    user = request.user
    
    # Get or create TOTP device
    devices = devices_for_user(user)
    device = None
    for d in devices:
        if isinstance(d, TOTPDevice):
            device = d
            break
    
    if not device:
        device = TOTPDevice.objects.create(user=user, name='default')
    
    # Generate QR code
    qr = QRCode(version=1, box_size=10, border=5)
    qr.add_data(device.config_url)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    img_str = base64.b64encode(buffer.getvalue()).decode()
    
    return Response({
        'qr_code': f'data:image/png;base64,{img_str}',
        'secret': device.key
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def verify_2fa(request):
    """
    Verify 2FA token and enable it
    """
    serializer = Verify2FASerializer(data=request.data)
    if serializer.is_valid():
        token = serializer.validated_data['token']
        user = request.user
        
        devices = devices_for_user(user)
        verified = False
        for device in devices:
            if isinstance(device, TOTPDevice) and device.verify_token(token):
                verified = True
                break
        
        if verified:
            user.otp_enabled = True
            user.otp_verified = True
            user.save()
            
            create_audit_log(
                user=user,
                action='2FA enabled',
                action_type='update',
                model_name='User',
                content_object=user,
                request=request
            )
            
            return Response({'message': '2FA habilitado com sucesso.'}, status=status.HTTP_200_OK)
        else:
            return Response(
                {'error': 'Token inválido.'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def disable_2fa(request):
    """
    Disable 2FA
    """
    user = request.user
    user.otp_enabled = False
    user.otp_verified = False
    user.save()
    
    # Delete TOTP devices
    TOTPDevice.objects.filter(user=user).delete()
    
    create_audit_log(
        user=user,
        action='2FA disabled',
        action_type='update',
        model_name='User',
        content_object=user,
        request=request
    )
    
    return Response({'message': '2FA desabilitado com sucesso.'}, status=status.HTTP_200_OK)


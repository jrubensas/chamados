"""
Serializers for accounts app
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django_otp import devices_for_user
from django_otp.plugins.otp_totp.models import TOTPDevice
from .models import User, UserCorporation, UserProfile
from apps.corporations.models import Corporation


class UserProfileSerializer(serializers.ModelSerializer):
    """User profile serializer"""
    
    class Meta:
        model = UserProfile
        fields = ['phone', 'bio', 'timezone', 'notification_preferences']
        read_only_fields = ['id']


class UserCorporationSerializer(serializers.ModelSerializer):
    """User corporation relationship serializer"""
    corporation_name = serializers.CharField(source='corporation.name', read_only=True)
    corporation_code = serializers.IntegerField(source='corporation.code', read_only=True)
    
    class Meta:
        model = UserCorporation
        fields = [
            'id', 'corporation', 'corporation_name', 'corporation_code',
            'is_admin', 'is_active', 'role', 'joined_at'
        ]
        read_only_fields = ['id', 'joined_at']


class UserSerializer(serializers.ModelSerializer):
    """User serializer"""
    profile = UserProfileSerializer(read_only=True)
    corporations = UserCorporationSerializer(many=True, read_only=True)
    full_name = serializers.CharField(source='get_full_name', read_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'full_name', 'is_active', 'is_superuser', 'is_staff',
            'otp_enabled', 'language', 'avatar', 'date_joined',
            'last_login', 'profile', 'corporations'
        ]
        read_only_fields = ['id', 'date_joined', 'last_login']


class UserRegistrationSerializer(serializers.ModelSerializer):
    """User registration serializer"""
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )
    password_confirm = serializers.CharField(write_only=True, required=True)
    corporation_name = serializers.CharField(write_only=True, required=True)
    corporation_email = serializers.EmailField(write_only=True, required=True)
    recaptcha_token = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = User
        fields = [
            'email', 'first_name', 'last_name',
            'password', 'password_confirm', 'corporation_name',
            'corporation_email', 'recaptcha_token'
        ]
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                "password": "As senhas não coincidem."
            })
        return attrs
    
    def create(self, validated_data):
        # Remove fields not in User model
        validated_data.pop('password_confirm')
        corporation_name = validated_data.pop('corporation_name')
        corporation_email = validated_data.pop('corporation_email')
        recaptcha_token = validated_data.pop('recaptcha_token', None)
        
        # Validate CAPTCHA
        if recaptcha_token:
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
                raise serializers.ValidationError({
                    "recaptcha": "Validação CAPTCHA falhou."
                })
        
        # Generate username from email if not provided
        email = validated_data.get('email')
        if 'username' not in validated_data or not validated_data.get('username'):
            username = email.split('@')[0]  # Use part before @ as username
            # Ensure username is unique
            base_username = username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
            validated_data['username'] = username
        
        # Create user
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        
        # Create corporation
        corporation = Corporation.objects.create(
            name=corporation_name,
            email=corporation_email
        )
        
        # Create user-corporation relationship as admin
        UserCorporation.objects.create(
            user=user,
            corporation=corporation,
            is_admin=True,
            role='admin'
        )
        
        # Create user profile (if not already created by signal)
        UserProfile.objects.get_or_create(user=user)
        
        return user


class LoginSerializer(serializers.Serializer):
    """Login serializer"""
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True)
    corporation_code = serializers.IntegerField(required=True)
    otp_token = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        corporation_code = attrs.get('corporation_code')
        otp_token = attrs.get('otp_token')
        
        if email and password:
            user = authenticate(request=self.context.get('request'), username=email, password=password)
            
            if not user:
                raise serializers.ValidationError('Credenciais inválidas.')
            
            if not user.is_active:
                raise serializers.ValidationError('Usuário inativo.')
            
            # Check if user belongs to corporation
            try:
                user_corp = UserCorporation.objects.get(
                    user=user,
                    corporation__code=corporation_code,
                    is_active=True
                )
            except UserCorporation.DoesNotExist:
                raise serializers.ValidationError('Usuário não pertence a esta corporação.')
            
            # Check 2FA if enabled
            if user.otp_enabled:
                if not otp_token:
                    raise serializers.ValidationError('Token 2FA é obrigatório.')
                
                devices = devices_for_user(user)
                verified = False
                for device in devices:
                    if isinstance(device, TOTPDevice) and device.verify_token(otp_token):
                        verified = True
                        break
                
                if not verified:
                    raise serializers.ValidationError('Token 2FA inválido.')
            
            attrs['user'] = user
            attrs['corporation'] = user_corp.corporation
            return attrs
        else:
            raise serializers.ValidationError('Email e senha são obrigatórios.')


class PasswordResetRequestSerializer(serializers.Serializer):
    """Password reset request serializer"""
    email = serializers.EmailField(required=True)
    corporation_code = serializers.IntegerField(required=True)
    
    def validate(self, attrs):
        email = attrs.get('email')
        corporation_code = attrs.get('corporation_code')
        
        try:
            user = User.objects.get(email=email)
            user_corp = UserCorporation.objects.get(
                user=user,
                corporation__code=corporation_code,
                is_active=True
            )
            attrs['user'] = user
            attrs['corporation'] = user_corp.corporation
        except (User.DoesNotExist, UserCorporation.DoesNotExist):
            # Don't reveal if user exists for security
            pass
        
        return attrs


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Password reset confirmation serializer"""
    token = serializers.CharField(required=True)
    new_password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )
    new_password_confirm = serializers.CharField(write_only=True, required=True)
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                "new_password": "As senhas não coincidem."
            })
        return attrs


class Enable2FASerializer(serializers.Serializer):
    """Enable 2FA serializer"""
    pass  # QR code will be generated in view


class Verify2FASerializer(serializers.Serializer):
    """Verify 2FA serializer"""
    token = serializers.CharField(required=True)


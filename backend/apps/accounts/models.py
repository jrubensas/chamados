"""
User and authentication models
"""
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.common.models import BaseModel
from apps.corporations.models import Corporation
from .managers import UserManager


class User(AbstractBaseUser, PermissionsMixin, BaseModel):
    """
    Custom User model
    """
    email = models.EmailField(
        unique=True,
        db_index=True,
        help_text=_("Email do usuário")
    )
    username = models.CharField(
        max_length=150,
        unique=True,
        db_index=True,
        help_text=_("Nome de usuário")
    )
    first_name = models.CharField(
        max_length=150,
        help_text=_("Primeiro nome")
    )
    last_name = models.CharField(
        max_length=150, help_text=_("Sobrenome")
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_("Indica se o usuário está ativo")
    )
    is_staff = models.BooleanField(
        default=False,
        help_text=_("Indica se o usuário pode acessar o admin")
    )
    is_superuser = models.BooleanField(
        default=False,
        help_text=_("Indica se o usuário é superusuário")
    )
    date_joined = models.DateTimeField(
        auto_now_add=True,
        help_text=_("Data de cadastro")
    )
    last_login = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Último login")
    )
    
    # 2FA
    otp_enabled = models.BooleanField(
        default=False,
        help_text=_("2FA habilitado")
    )
    otp_verified = models.BooleanField(
        default=False,
        help_text=_("2FA verificado")
    )
    
    # Password reset
    password_reset_token = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text=_("Token para reset de senha")
    )
    password_reset_expires = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Expiração do token de reset")
    )
    
    # Language preference
    language = models.CharField(
        max_length=10,
        default='pt-br',
        choices=[
            ('pt-br', 'Português'),
            ('en-us', 'English'),
            ('fr-fr', 'Français'),
        ],
        help_text=_("Idioma preferido")
    )
    
    # Avatar
    avatar = models.URLField(
        blank=True,
        null=True,
        help_text=_("URL do avatar")
    )
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']
    
    class Meta:
        db_table = 'users'
        verbose_name = _('Usuário')
        verbose_name_plural = _('Usuários')
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['username']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return f"{self.email} ({self.username})"
    
    def get_full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    def get_short_name(self):
        return self.first_name


class UserCorporation(BaseModel):
    """
    Relationship between User and Corporation
    A user can belong to multiple corporations
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='corporations'
    )
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='users'
    )
    is_admin = models.BooleanField(
        default=False,
        help_text=_("Indica se o usuário é administrador da corporação")
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_("Indica se o usuário está ativo nesta corporação")
    )
    role = models.CharField(
        max_length=50,
        default='agent',
        choices=[
            ('admin', _('Administrador')),
            ('agent', _('Agente')),
            ('viewer', _('Visualizador')),
        ],
        help_text=_("Papel do usuário na corporação")
    )
    joined_at = models.DateTimeField(
        auto_now_add=True,
        help_text=_("Data de entrada na corporação")
    )
    
    class Meta:
        db_table = 'user_corporations'
        verbose_name = _('Usuário-Corporação')
        verbose_name_plural = _('Usuários-Corporações')
        unique_together = [['user', 'corporation']]
        indexes = [
            models.Index(fields=['user', 'corporation']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.corporation.name}"


class UserProfile(BaseModel):
    """
    Extended user profile
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text=_("Telefone")
    )
    bio = models.TextField(
        blank=True,
        null=True,
        help_text=_("Biografia")
    )
    timezone = models.CharField(
        max_length=50,
        default='UTC',
        help_text=_("Fuso horário")
    )
    notification_preferences = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Preferências de notificação")
    )
    
    class Meta:
        db_table = 'user_profiles'
        verbose_name = _('Perfil do Usuário')
        verbose_name_plural = _('Perfis dos Usuários')
    
    def __str__(self):
        return f"Profile of {self.user.email}"


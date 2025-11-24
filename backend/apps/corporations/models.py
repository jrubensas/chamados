"""
Models for Corporation management
"""
from django.db import models
from django.core.validators import RegexValidator
from django.utils.translation import gettext_lazy as _
from apps.common.models import BaseModel


class Corporation(BaseModel):
    """
    Corporation model - Multi-tenant system
    """
    code = models.PositiveIntegerField(
        unique=True,
        db_index=True,
        help_text=_("Código único da corporação (incremental a partir de 10000)")
    )
    name = models.CharField(
        max_length=255,
        help_text=_("Nome da corporação")
    )
    legal_name = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text=_("Razão social")
    )
    email = models.EmailField(
        help_text=_("Email principal da corporação")
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        validators=[RegexValidator(
            regex=r'^\+?1?\d{9,15}$',
            message=_("Número de telefone deve estar em formato válido")
        )],
        help_text=_("Telefone de contato")
    )
    website = models.URLField(
        blank=True,
        null=True,
        help_text=_("Website da corporação")
    )
    address = models.TextField(
        blank=True,
        null=True,
        help_text=_("Endereço completo")
    )
    timezone = models.CharField(
        max_length=50,
        default='UTC',
        help_text=_("Fuso horário da corporação")
    )
    language = models.CharField(
        max_length=10,
        default='pt-br',
        choices=[
            ('pt-br', 'Português'),
            ('en-us', 'English'),
            ('fr-fr', 'Français'),
        ],
        help_text=_("Idioma padrão da corporação")
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_("Indica se a corporação está ativa")
    )
    logo = models.URLField(
        blank=True,
        null=True,
        help_text=_("URL do logo da corporação")
    )
    
    # Email configuration for ticket creation
    email_inbox = models.EmailField(
        blank=True,
        null=True,
        help_text=_("Email para receber chamados")
    )
    email_inbox_password = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text=_("Senha do email (criptografada)")
    )
    email_inbox_server = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text=_("Servidor de email (IMAP)")
    )
    email_inbox_port = models.PositiveIntegerField(
        blank=True,
        null=True,
        default=993,
        help_text=_("Porta do servidor de email")
    )
    
    # Chatbot configuration
    chatbot_enabled = models.BooleanField(
        default=False,
        help_text=_("Indica se o chatbot está habilitado")
    )
    chatbot_config = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Configurações do chatbot")
    )
    
    class Meta:
        db_table = 'corporations'
        verbose_name = _('Corporação')
        verbose_name_plural = _('Corporações')
        ordering = ['code']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return f"{self.code} - {self.name}"
    
    def save(self, *args, **kwargs):
        if not self.code:
            # Generate incremental code starting from 10000
            last_corp = Corporation.objects.order_by('-code').first()
            if last_corp:
                self.code = last_corp.code + 1
            else:
                from django.conf import settings
                self.code = getattr(settings, 'CORPORATION_CODE_START', 10000)
        super().save(*args, **kwargs)


class CorporationSettings(BaseModel):
    """
    Additional settings for each corporation
    """
    corporation = models.OneToOneField(
        Corporation,
        on_delete=models.CASCADE,
        related_name='settings'
    )
    
    # Ticket settings
    auto_assign_tickets = models.BooleanField(
        default=True,
        help_text=_("Atribuir tickets automaticamente")
    )
    allow_public_tickets = models.BooleanField(
        default=True,
        help_text=_("Permitir criação de tickets públicos")
    )
    require_captcha = models.BooleanField(
        default=True,
        help_text=_("Requerer CAPTCHA em formulários públicos")
    )
    
    # Notification settings
    notify_on_ticket_created = models.BooleanField(
        default=True,
        help_text=_("Notificar quando ticket é criado")
    )
    notify_on_ticket_updated = models.BooleanField(
        default=True,
        help_text=_("Notificar quando ticket é atualizado")
    )
    notify_on_ticket_closed = models.BooleanField(
        default=True,
        help_text=_("Notificar quando ticket é fechado")
    )
    
    # Knowledge base settings
    auto_generate_knowledge = models.BooleanField(
        default=True,
        help_text=_("Gerar conhecimento automaticamente ao fechar ticket")
    )
    require_approval_for_knowledge = models.BooleanField(
        default=False,
        help_text=_("Requerer aprovação para publicar conhecimento")
    )
    
    # Custom fields
    custom_fields = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Campos customizados")
    )
    
    class Meta:
        db_table = 'corporation_settings'
        verbose_name = _('Configuração da Corporação')
        verbose_name_plural = _('Configurações das Corporações')
    
    def __str__(self):
        return f"Settings for {self.corporation.name}"



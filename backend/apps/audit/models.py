"""
Audit and logging models
"""
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey
from apps.common.models import BaseModel
from apps.accounts.models import User
from apps.corporations.models import Corporation


class AuditLog(BaseModel):
    """
    Comprehensive audit log for all system actions
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    action = models.CharField(
        max_length=100,
        db_index=True,
        help_text=_("Ação realizada")
    )
    action_type = models.CharField(
        max_length=50,
        choices=[
            ('create', _('Criar')),
            ('update', _('Atualizar')),
            ('delete', _('Excluir')),
            ('view', _('Visualizar')),
            ('login', _('Login')),
            ('logout', _('Logout')),
            ('export', _('Exportar')),
            ('import', _('Importar')),
            ('other', _('Outro')),
        ],
        db_index=True,
        help_text=_("Tipo de ação")
    )
    model_name = models.CharField(
        max_length=100,
        db_index=True,
        help_text=_("Nome do modelo")
    )
    object_id = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text=_("ID do objeto")
    )
    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    content_object = GenericForeignKey('content_type', 'object_id')
    
    # Request information
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        help_text=_("Endereço IP")
    )
    user_agent = models.TextField(
        blank=True,
        null=True,
        help_text=_("User Agent")
    )
    request_path = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        help_text=_("Caminho da requisição")
    )
    request_method = models.CharField(
        max_length=10,
        blank=True,
        null=True,
        help_text=_("Método HTTP")
    )
    
    # Changes
    changes = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Mudanças realizadas")
    )
    old_values = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Valores antigos")
    )
    new_values = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Valores novos")
    )
    
    # Additional information
    description = models.TextField(
        blank=True,
        null=True,
        help_text=_("Descrição adicional")
    )
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Metadados adicionais")
    )
    
    class Meta:
        db_table = 'audit_logs'
        verbose_name = _('Log de Auditoria')
        verbose_name_plural = _('Logs de Auditoria')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['corporation', 'created_at']),
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['action_type', 'created_at']),
            models.Index(fields=['model_name', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.action} - {self.user} - {self.created_at}"



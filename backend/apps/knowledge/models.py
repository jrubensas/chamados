"""
Knowledge Base models
"""
from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.common.models import BaseModel
from apps.corporations.models import Corporation
from apps.accounts.models import User
from apps.tickets.models import Ticket


class KnowledgeBase(BaseModel):
    """
    Knowledge Base article
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='knowledge_base'
    )
    title = models.CharField(
        max_length=255,
        help_text=_("Título do conhecimento")
    )
    content = models.TextField(
        help_text=_("Conteúdo do conhecimento")
    )
    summary = models.TextField(
        blank=True,
        null=True,
        help_text=_("Sumário do conhecimento")
    )
    is_published = models.BooleanField(
        default=False,
        db_index=True,
        help_text=_("Publicado")
    )
    is_approved = models.BooleanField(
        default=False,
        help_text=_("Aprovado para publicação")
    )
    approved_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_knowledge'
    )
    approved_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Data de aprovação")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_knowledge'
    )
    views_count = models.PositiveIntegerField(
        default=0,
        help_text=_("Número de visualizações")
    )
    helpful_count = models.PositiveIntegerField(
        default=0,
        help_text=_("Número de vezes marcado como útil")
    )
    
    # Categories and tags
    category = models.ForeignKey(
        'knowledge.KnowledgeCategory',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='articles'
    )
    tags = models.ManyToManyField(
        'knowledge.KnowledgeTag',
        related_name='articles',
        blank=True
    )
    
    # Related tickets
    related_tickets = models.ManyToManyField(
        Ticket,
        related_name='knowledge_articles',
        blank=True
    )
    
    class Meta:
        db_table = 'knowledge_base'
        verbose_name = _('Base de Conhecimento')
        verbose_name_plural = _('Bases de Conhecimento')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['corporation', 'is_published']),
            models.Index(fields=['is_published', 'is_approved']),
        ]
    
    def __str__(self):
        return f"{self.title} ({self.corporation.code})"


class KnowledgeCategory(BaseModel):
    """
    Categories for knowledge base
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='knowledge_categories'
    )
    name = models.CharField(
        max_length=255,
        help_text=_("Nome da categoria")
    )
    slug = models.SlugField(
        max_length=255,
        help_text=_("Slug da categoria")
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text=_("Descrição da categoria")
    )
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children'
    )
    order = models.IntegerField(
        default=0,
        help_text=_("Ordem de exibição")
    )
    
    class Meta:
        db_table = 'knowledge_categories'
        verbose_name = _('Categoria de Conhecimento')
        verbose_name_plural = _('Categorias de Conhecimento')
        unique_together = [['corporation', 'slug']]
        ordering = ['order', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.corporation.code})"


class KnowledgeTag(BaseModel):
    """
    Tags for knowledge base
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='knowledge_tags'
    )
    name = models.CharField(
        max_length=100,
        help_text=_("Nome da tag")
    )
    slug = models.SlugField(
        max_length=100,
        help_text=_("Slug da tag")
    )
    
    class Meta:
        db_table = 'knowledge_tags'
        verbose_name = _('Tag de Conhecimento')
        verbose_name_plural = _('Tags de Conhecimento')
        unique_together = [['corporation', 'slug']]
    
    def __str__(self):
        return f"{self.name} ({self.corporation.code})"


class KnowledgeAttachment(BaseModel):
    """
    Attachments for knowledge base articles
    """
    knowledge = models.ForeignKey(
        KnowledgeBase,
        on_delete=models.CASCADE,
        related_name='attachments'
    )
    file_name = models.CharField(
        max_length=255,
        help_text=_("Nome do arquivo")
    )
    file_url = models.URLField(
        help_text=_("URL do arquivo")
    )
    file_size = models.BigIntegerField(
        help_text=_("Tamanho do arquivo")
    )
    file_type = models.CharField(
        max_length=100,
        help_text=_("Tipo MIME do arquivo")
    )
    
    class Meta:
        db_table = 'knowledge_attachments'
        verbose_name = _('Anexo de Conhecimento')
        verbose_name_plural = _('Anexos de Conhecimento')
    
    def __str__(self):
        return f"{self.file_name} - {self.knowledge.title}"



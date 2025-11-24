"""
Ticket/Chamado models
"""
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.common.models import BaseModel
from apps.corporations.models import Corporation
from apps.accounts.models import User


class TicketStatus(models.TextChoices):
    """Ticket status choices"""
    OPEN = 'open', _('Aberto')
    IN_PROGRESS = 'in_progress', _('Em Progresso')
    WAITING = 'waiting', _('Aguardando')
    RESOLVED = 'resolved', _('Resolvido')
    CLOSED = 'closed', _('Fechado')
    CANCELLED = 'cancelled', _('Cancelado')


class TicketPriority(models.TextChoices):
    """Ticket priority choices"""
    LOW = 'low', _('Baixa')
    MEDIUM = 'medium', _('Média')
    HIGH = 'high', _('Alta')
    URGENT = 'urgent', _('Urgente')


class TicketSource(models.TextChoices):
    """Ticket creation source"""
    PUBLIC_LINK = 'public_link', _('Link Público')
    AGENT = 'agent', _('Agente')
    EMAIL = 'email', _('Email')
    CHATBOT = 'chatbot', _('Chatbot')


class Ticket(BaseModel):
    """
    Ticket/Chamado model
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='tickets'
    )
    ticket_number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text=_("Número do ticket (formato: número-código_corporação)")
    )
    title = models.CharField(
        max_length=255,
        help_text=_("Título do ticket")
    )
    description = models.TextField(
        help_text=_("Descrição do ticket")
    )
    status = models.CharField(
        max_length=20,
        choices=TicketStatus.choices,
        default=TicketStatus.OPEN,
        db_index=True,
        help_text=_("Status do ticket")
    )
    priority = models.CharField(
        max_length=20,
        choices=TicketPriority.choices,
        default=TicketPriority.MEDIUM,
        db_index=True,
        help_text=_("Prioridade do ticket")
    )
    source = models.CharField(
        max_length=20,
        choices=TicketSource.choices,
        help_text=_("Origem do ticket")
    )
    
    # Customer information
    customer_name = models.CharField(
        max_length=255,
        help_text=_("Nome do cliente")
    )
    customer_email = models.EmailField(
        help_text=_("Email do cliente")
    )
    customer_phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text=_("Telefone do cliente")
    )
    
    # Assignment
    assigned_to = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_tickets',
        help_text=_("Agente atribuído")
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_tickets',
        help_text=_("Usuário que criou o ticket")
    )
    
    # Product information (for public link tickets)
    product = models.ForeignKey(
        'tickets.Product',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tickets',
        help_text=_("Produto relacionado")
    )
    
    # Dates
    opened_at = models.DateTimeField(
        auto_now_add=True,
        help_text=_("Data de abertura")
    )
    resolved_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Data de resolução")
    )
    closed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Data de fechamento")
    )
    first_response_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Data da primeira resposta")
    )
    
    # SLA
    sla_due_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text=_("Data limite do SLA")
    )
    sla_response_time = models.IntegerField(
        null=True,
        blank=True,
        help_text=_("Tempo de resposta do SLA (minutos)")
    )
    
    # Knowledge
    knowledge_base = models.ForeignKey(
        'knowledge.KnowledgeBase',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tickets',
        help_text=_("Base de conhecimento relacionada")
    )
    
    # Metadata
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text=_("Metadados adicionais")
    )
    
    class Meta:
        db_table = 'tickets'
        verbose_name = _('Ticket')
        verbose_name_plural = _('Tickets')
        ordering = ['-opened_at']
        indexes = [
            models.Index(fields=['corporation', 'status']),
            models.Index(fields=['ticket_number']),
            models.Index(fields=['assigned_to', 'status']),
            models.Index(fields=['priority', 'status']),
        ]
    
    def __str__(self):
        return f"{self.ticket_number} - {self.title}"
    
    def save(self, *args, **kwargs):
        if not self.ticket_number:
            # Generate ticket number: incremental_number-corporation_code
            last_ticket = Ticket.objects.filter(
                corporation=self.corporation
            ).order_by('-id').first()
            
            if last_ticket:
                # Extract number from last ticket
                last_number = int(last_ticket.ticket_number.split('-')[0])
                new_number = last_number + 1
            else:
                new_number = 1
            
            self.ticket_number = f"{new_number}-{self.corporation.code}"
        
        super().save(*args, **kwargs)


class TicketTag(BaseModel):
    """
    Tags for tickets (type, category, etc.)
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='ticket_tags'
    )
    name = models.CharField(
        max_length=100,
        help_text=_("Nome da tag")
    )
    slug = models.SlugField(
        max_length=100,
        unique=True,
        help_text=_("Slug da tag")
    )
    color = models.CharField(
        max_length=7,
        default='#000000',
        help_text=_("Cor da tag (hex)")
    )
    tag_type = models.CharField(
        max_length=50,
        choices=[
            ('type', _('Tipo')),
            ('category', _('Categoria')),
            ('priority', _('Prioridade')),
            ('custom', _('Customizado')),
        ],
        default='custom',
        help_text=_("Tipo da tag")
    )
    
    class Meta:
        db_table = 'ticket_tags'
        verbose_name = _('Tag de Ticket')
        verbose_name_plural = _('Tags de Tickets')
        unique_together = [['corporation', 'slug']]
    
    def __str__(self):
        return f"{self.name} ({self.corporation.code})"


class TicketTagRelation(BaseModel):
    """
    Many-to-many relationship between tickets and tags
    """
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='tags'
    )
    tag = models.ForeignKey(
        TicketTag,
        on_delete=models.CASCADE,
        related_name='tickets'
    )
    
    class Meta:
        db_table = 'ticket_tag_relations'
        verbose_name = _('Relação Ticket-Tag')
        verbose_name_plural = _('Relações Ticket-Tag')
        unique_together = [['ticket', 'tag']]
    
    def __str__(self):
        return f"{self.ticket.ticket_number} - {self.tag.name}"


class TicketQueue(BaseModel):
    """
    Queue for organizing tickets
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='queues'
    )
    name = models.CharField(
        max_length=255,
        help_text=_("Nome da fila")
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text=_("Descrição da fila")
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_("Fila ativa")
    )
    priority = models.IntegerField(
        default=0,
        help_text=_("Prioridade da fila (maior = mais prioritária)")
    )
    agents = models.ManyToManyField(
        User,
        related_name='queues',
        blank=True,
        help_text=_("Agentes da fila")
    )
    tags = models.ManyToManyField(
        TicketTag,
        related_name='queues',
        blank=True,
        help_text=_("Tags que direcionam para esta fila")
    )
    
    class Meta:
        db_table = 'ticket_queues'
        verbose_name = _('Fila de Tickets')
        verbose_name_plural = _('Filas de Tickets')
        ordering = ['-priority', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.corporation.code})"


class TicketQueueRelation(BaseModel):
    """
    Many-to-many relationship between tickets and queues
    """
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='queues'
    )
    queue = models.ForeignKey(
        TicketQueue,
        on_delete=models.CASCADE,
        related_name='tickets'
    )
    
    class Meta:
        db_table = 'ticket_queue_relations'
        verbose_name = _('Relação Ticket-Fila')
        verbose_name_plural = _('Relações Ticket-Fila')
        unique_together = [['ticket', 'queue']]
    
    def __str__(self):
        return f"{self.ticket.ticket_number} - {self.queue.name}"


class TicketComment(BaseModel):
    """
    Comments on tickets
    """
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='ticket_comments'
    )
    comment = models.TextField(
        help_text=_("Comentário")
    )
    is_internal = models.BooleanField(
        default=False,
        help_text=_("Comentário interno (não visível para cliente)")
    )
    is_system = models.BooleanField(
        default=False,
        help_text=_("Comentário do sistema")
    )
    
    class Meta:
        db_table = 'ticket_comments'
        verbose_name = _('Comentário do Ticket')
        verbose_name_plural = _('Comentários dos Tickets')
        ordering = ['created_at']
    
    def __str__(self):
        return f"Comment on {self.ticket.ticket_number}"


class TicketAttachment(BaseModel):
    """
    Attachments for tickets (images, videos, audio, files)
    """
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='attachments'
    )
    file_name = models.CharField(
        max_length=255,
        help_text=_("Nome do arquivo")
    )
    file_url = models.URLField(
        help_text=_("URL do arquivo no MinIO")
    )
    file_size = models.BigIntegerField(
        help_text=_("Tamanho do arquivo em bytes")
    )
    file_type = models.CharField(
        max_length=100,
        help_text=_("Tipo MIME do arquivo")
    )
    attachment_type = models.CharField(
        max_length=20,
        choices=[
            ('image', _('Imagem')),
            ('video', _('Vídeo')),
            ('audio', _('Áudio')),
            ('file', _('Arquivo')),
        ],
        help_text=_("Tipo de anexo")
    )
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='ticket_attachments'
    )
    
    class Meta:
        db_table = 'ticket_attachments'
        verbose_name = _('Anexo do Ticket')
        verbose_name_plural = _('Anexos dos Tickets')
    
    def __str__(self):
        return f"{self.file_name} - {self.ticket.ticket_number}"


class TicketHistory(BaseModel):
    """
    History of ticket changes for audit
    """
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='history'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='ticket_history'
    )
    action = models.CharField(
        max_length=100,
        help_text=_("Ação realizada")
    )
    field = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text=_("Campo alterado")
    )
    old_value = models.TextField(
        blank=True,
        null=True,
        help_text=_("Valor antigo")
    )
    new_value = models.TextField(
        blank=True,
        null=True,
        help_text=_("Valor novo")
    )
    
    class Meta:
        db_table = 'ticket_history'
        verbose_name = _('Histórico do Ticket')
        verbose_name_plural = _('Históricos dos Tickets')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.action} on {self.ticket.ticket_number}"


class ProductCategory(BaseModel):
    """
    Categories for products
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='product_categories'
    )
    name = models.CharField(
        max_length=255,
        help_text=_("Nome da categoria")
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text=_("Descrição da categoria")
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_("Categoria ativa")
    )
    order = models.IntegerField(
        default=0,
        help_text=_("Ordem de exibição")
    )
    
    class Meta:
        db_table = 'product_categories'
        verbose_name = _('Categoria de Produto')
        verbose_name_plural = _('Categorias de Produtos')
        ordering = ['order', 'name']
        unique_together = [['corporation', 'name']]
    
    def __str__(self):
        return f"{self.name} ({self.corporation.code})"


class Product(BaseModel):
    """
    Products for public ticket creation
    """
    corporation = models.ForeignKey(
        Corporation,
        on_delete=models.CASCADE,
        related_name='products'
    )
    category = models.ForeignKey(
        'ProductCategory',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='products',
        help_text=_("Categoria do produto")
    )
    name = models.CharField(
        max_length=255,
        help_text=_("Nome do produto")
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text=_("Descrição do produto")
    )
    is_active = models.BooleanField(
        default=True,
        help_text=_("Produto ativo")
    )
    template = models.TextField(
        help_text=_("Template de perguntas para o produto")
    )
    public_link = models.CharField(
        max_length=255,
        unique=True,
        db_index=True,
        blank=True,
        null=True,
        help_text=_("Link público único para criar tickets (gerado automaticamente se não fornecido)")
    )
    
    class Meta:
        db_table = 'products'
        verbose_name = _('Produto')
        verbose_name_plural = _('Produtos')
    
    def __str__(self):
        return f"{self.name} ({self.corporation.code})"


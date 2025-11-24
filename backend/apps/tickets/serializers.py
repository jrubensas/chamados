"""
Serializers for tickets app
"""
from rest_framework import serializers
from .models import (
    Ticket, TicketTag, TicketQueue, TicketComment,
    TicketAttachment, Product, ProductCategory
)


class TicketAttachmentSerializer(serializers.ModelSerializer):
    """Ticket attachment serializer"""
    
    class Meta:
        model = TicketAttachment
        fields = ['id', 'file_name', 'file_url', 'file_size', 'file_type', 'attachment_type', 'created_at']
        read_only_fields = ['id', 'created_at']


class TicketCommentSerializer(serializers.ModelSerializer):
    """Ticket comment serializer"""
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    
    class Meta:
        model = TicketComment
        fields = ['id', 'comment', 'is_internal', 'is_system', 'user_name', 'created_at']
        read_only_fields = ['id', 'user_name', 'created_at']


class TicketSerializer(serializers.ModelSerializer):
    """Ticket serializer"""
    comments = TicketCommentSerializer(many=True, read_only=True)
    attachments = TicketAttachmentSerializer(many=True, read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    tags = serializers.SerializerMethodField()
    queues = serializers.SerializerMethodField()
    
    class Meta:
        model = Ticket
        fields = [
            'id', 'ticket_number', 'title', 'description', 'status', 'priority',
            'source', 'customer_name', 'customer_email', 'customer_phone',
            'assigned_to', 'assigned_to_name', 'created_by', 'created_by_name',
            'product', 'opened_at', 'resolved_at', 'closed_at', 'first_response_at',
            'sla_due_date', 'knowledge_base', 'tags', 'queues', 'comments',
            'attachments', 'metadata'
        ]
        read_only_fields = ['id', 'ticket_number', 'opened_at']
    
    def get_tags(self, obj):
        return [tag.tag.name for tag in obj.tags.all()]
    
    def get_queues(self, obj):
        return [{
            'id': queue.queue.id,
            'name': queue.queue.name
        } for queue in obj.queues.all()]


class TicketTagSerializer(serializers.ModelSerializer):
    """Ticket tag serializer"""
    
    class Meta:
        model = TicketTag
        fields = ['id', 'name', 'slug', 'color', 'tag_type']
        read_only_fields = ['id']


class TicketQueueSerializer(serializers.ModelSerializer):
    """Ticket queue serializer"""
    agents_count = serializers.IntegerField(source='agents.count', read_only=True)
    
    class Meta:
        model = TicketQueue
        fields = [
            'id', 'name', 'description', 'is_active', 'priority',
            'agents', 'agents_count', 'tags'
        ]
        read_only_fields = ['id']


class ProductCategorySerializer(serializers.ModelSerializer):
    """Product category serializer"""
    
    class Meta:
        model = ProductCategory
        fields = ['id', 'name', 'description', 'is_active', 'order']
        read_only_fields = ['id']


class ProductSerializer(serializers.ModelSerializer):
    """Product serializer"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = Product
        fields = ['id', 'name', 'description', 'is_active', 'template', 'public_link', 'category', 'category_name']
        read_only_fields = ['id']
        extra_kwargs = {
            'public_link': {'required': False, 'allow_blank': True, 'allow_null': True}
        }


class PublicTicketCreateSerializer(serializers.Serializer):
    """Serializer for public ticket creation"""
    customer_name = serializers.CharField(required=True)
    customer_email = serializers.EmailField(required=True)
    customer_phone = serializers.CharField(required=False, allow_blank=True)
    description = serializers.CharField(required=True)
    recaptcha_token = serializers.CharField(required=False)
    
    def create(self, validated_data):
        product = self.context.get('product')
        if not product:
            raise serializers.ValidationError('Produto não encontrado.')
        
        corporation = product.corporation
        
        ticket = Ticket.objects.create(
            corporation=corporation,
            product=product,
            title=f"Ticket via {product.name}",
            description=validated_data['description'],
            customer_name=validated_data['customer_name'],
            customer_email=validated_data['customer_email'],
            customer_phone=validated_data.get('customer_phone', ''),
            source='public_link'
        )
        
        return ticket


"""
Serializers for knowledge app
"""
from rest_framework import serializers
from .models import KnowledgeBase, KnowledgeCategory, KnowledgeTag, KnowledgeAttachment


class KnowledgeAttachmentSerializer(serializers.ModelSerializer):
    """Knowledge attachment serializer"""
    
    class Meta:
        model = KnowledgeAttachment
        fields = ['id', 'file_name', 'file_url', 'file_size', 'file_type', 'created_at']
        read_only_fields = ['id', 'created_at']


class KnowledgeTagSerializer(serializers.ModelSerializer):
    """Knowledge tag serializer"""
    
    class Meta:
        model = KnowledgeTag
        fields = ['id', 'name', 'slug']
        read_only_fields = ['id']


class KnowledgeCategorySerializer(serializers.ModelSerializer):
    """Knowledge category serializer"""
    
    class Meta:
        model = KnowledgeCategory
        fields = ['id', 'name', 'slug', 'description', 'parent', 'order']
        read_only_fields = ['id']


class KnowledgeBaseSerializer(serializers.ModelSerializer):
    """Knowledge base serializer"""
    attachments = KnowledgeAttachmentSerializer(many=True, read_only=True)
    tags = KnowledgeTagSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.get_full_name', read_only=True)
    
    class Meta:
        model = KnowledgeBase
        fields = [
            'id', 'title', 'content', 'summary', 'is_published', 'is_approved',
            'approved_by', 'approved_by_name', 'approved_at', 'created_by',
            'created_by_name', 'views_count', 'helpful_count', 'category',
            'category_name', 'tags', 'attachments', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'approved_by_name', 'created_by_name', 'category_name',
            'views_count', 'helpful_count', 'created_at', 'updated_at'
        ]



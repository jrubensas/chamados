"""
Admin for knowledge app
"""
from django.contrib import admin
from .models import KnowledgeBase, KnowledgeCategory, KnowledgeTag, KnowledgeAttachment


@admin.register(KnowledgeBase)
class KnowledgeBaseAdmin(admin.ModelAdmin):
    list_display = ['title', 'corporation', 'is_published', 'is_approved', 'views_count', 'created_at']
    list_filter = ['is_published', 'is_approved', 'corporation']
    search_fields = ['title', 'content']
    readonly_fields = ['views_count', 'helpful_count']


@admin.register(KnowledgeCategory)
class KnowledgeCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'corporation', 'parent', 'order']
    list_filter = ['corporation']
    search_fields = ['name']


@admin.register(KnowledgeTag)
class KnowledgeTagAdmin(admin.ModelAdmin):
    list_display = ['name', 'corporation']
    list_filter = ['corporation']
    search_fields = ['name']



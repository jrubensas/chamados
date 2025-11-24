"""
Admin for audit app
"""
from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['action', 'user', 'corporation', 'action_type', 'model_name', 'created_at']
    list_filter = ['action_type', 'model_name', 'corporation', 'created_at']
    search_fields = ['action', 'user__email', 'description']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'created_at'



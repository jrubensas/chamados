"""
Admin for corporations app
"""
from django.contrib import admin
from .models import Corporation, CorporationSettings


@admin.register(Corporation)
class CorporationAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'email', 'is_active', 'language', 'created_at']
    list_filter = ['is_active', 'language']
    search_fields = ['code', 'name', 'email']
    readonly_fields = ['code']


@admin.register(CorporationSettings)
class CorporationSettingsAdmin(admin.ModelAdmin):
    list_display = ['corporation', 'auto_assign_tickets', 'require_captcha']
    search_fields = ['corporation__name']



"""
Admin for tickets app
"""
from django.contrib import admin
from .models import (
    Ticket, TicketTag, TicketTagRelation, TicketQueue,
    TicketQueueRelation, TicketComment, TicketAttachment,
    TicketHistory, Product
)


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ['ticket_number', 'title', 'status', 'priority', 'corporation', 'assigned_to', 'opened_at']
    list_filter = ['status', 'priority', 'source', 'corporation']
    search_fields = ['ticket_number', 'title', 'customer_email']
    readonly_fields = ['ticket_number', 'opened_at']


@admin.register(TicketTag)
class TicketTagAdmin(admin.ModelAdmin):
    list_display = ['name', 'tag_type', 'corporation', 'color']
    list_filter = ['tag_type', 'corporation']
    search_fields = ['name']


@admin.register(TicketQueue)
class TicketQueueAdmin(admin.ModelAdmin):
    list_display = ['name', 'corporation', 'priority', 'is_active']
    list_filter = ['is_active', 'corporation']
    search_fields = ['name']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'corporation', 'is_active', 'public_link']
    list_filter = ['is_active', 'corporation']
    search_fields = ['name', 'public_link']



"""
Serializers for corporations app
"""
from rest_framework import serializers
from .models import Corporation, CorporationSettings


class CorporationSettingsSerializer(serializers.ModelSerializer):
    """Corporation settings serializer"""
    
    class Meta:
        model = CorporationSettings
        fields = [
            'auto_assign_tickets', 'allow_public_tickets', 'require_captcha',
            'notify_on_ticket_created', 'notify_on_ticket_updated',
            'notify_on_ticket_closed', 'auto_generate_knowledge',
            'require_approval_for_knowledge', 'custom_fields'
        ]


class CorporationSerializer(serializers.ModelSerializer):
    """Corporation serializer"""
    settings = CorporationSettingsSerializer(read_only=True)
    
    class Meta:
        model = Corporation
        fields = [
            'id', 'code', 'name', 'legal_name', 'email', 'phone',
            'website', 'address', 'timezone', 'language', 'is_active',
            'logo', 'email_inbox', 'chatbot_enabled', 'settings',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'code', 'created_at', 'updated_at']



"""
Serializers for audit app
"""
from rest_framework import serializers
from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):
    """Audit log serializer"""
    user_email = serializers.CharField(source='user.email', read_only=True)
    corporation_name = serializers.CharField(source='corporation.name', read_only=True)
    corporation_code = serializers.IntegerField(source='corporation.code', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_email', 'corporation', 'corporation_name',
            'corporation_code', 'action', 'action_type', 'model_name',
            'object_id', 'ip_address', 'user_agent', 'request_path',
            'request_method', 'changes', 'old_values', 'new_values',
            'description', 'metadata', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']



"""
Audit utilities
"""
from apps.audit.models import AuditLog
from apps.common.utils import get_client_ip


def create_audit_log(
    user=None,
    corporation=None,
    action='',
    action_type='other',
    model_name='',
    content_object=None,
    changes=None,
    old_values=None,
    new_values=None,
    description=None,
    request=None,
    metadata=None
):
    """
    Create an audit log entry
    """
    audit_info = {}
    if request:
        audit_info = {
            'ip_address': get_client_ip(request),
            'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            'request_path': request.path,
            'request_method': request.method,
        }
    elif hasattr(request, '_audit_info'):
        audit_info = request._audit_info
    
    content_type = None
    object_id = None
    if content_object:
        from django.contrib.contenttypes.models import ContentType
        content_type = ContentType.objects.get_for_model(content_object)
        object_id = content_object.pk
    
    return AuditLog.objects.create(
        user=user,
        corporation=corporation,
        action=action,
        action_type=action_type,
        model_name=model_name,
        content_type=content_type,
        object_id=object_id,
        ip_address=audit_info.get('ip_address'),
        user_agent=audit_info.get('user_agent'),
        request_path=audit_info.get('request_path'),
        request_method=audit_info.get('request_method'),
        changes=changes or {},
        old_values=old_values or {},
        new_values=new_values or {},
        description=description,
        metadata=metadata or {}
    )



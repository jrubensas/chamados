"""
Signals for corporations app
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Corporation, CorporationSettings
from apps.audit.utils import create_audit_log


@receiver(post_save, sender=Corporation)
def create_corporation_settings(sender, instance, created, **kwargs):
    """
    Create default settings when corporation is created
    """
    if created:
        CorporationSettings.objects.get_or_create(corporation=instance)
        
        create_audit_log(
            corporation=instance,
            action=f'Corporation {instance.code} created',
            action_type='create',
            model_name='Corporation',
            content_object=instance
        )



"""
Signals for accounts app
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User
from apps.audit.utils import create_audit_log


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """
    Create user profile when user is created
    """
    if created:
        from .models import UserProfile
        UserProfile.objects.get_or_create(user=instance)


@receiver(post_save, sender=User)
def log_user_changes(sender, instance, created, **kwargs):
    """
    Log user changes for audit
    """
    if created:
        create_audit_log(
            user=instance,
            action='User created',
            action_type='create',
            model_name='User',
            content_object=instance
        )



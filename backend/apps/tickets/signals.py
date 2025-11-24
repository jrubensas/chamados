"""
Signals for tickets app
"""
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.utils import timezone
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Ticket, TicketHistory
from apps.audit.utils import create_audit_log


@receiver(pre_save, sender=Ticket)
def track_ticket_changes(sender, instance, **kwargs):
    """
    Track ticket field changes
    """
    if instance.pk:
        try:
            old_instance = Ticket.objects.get(pk=instance.pk)
            
            # Track status changes
            if old_instance.status != instance.status:
                TicketHistory.objects.create(
                    ticket=instance,
                    action=f'Status changed from {old_instance.status} to {instance.status}',
                    field='status',
                    old_value=old_instance.status,
                    new_value=instance.status
                )
            
            # Track priority changes
            if old_instance.priority != instance.priority:
                TicketHistory.objects.create(
                    ticket=instance,
                    action=f'Priority changed from {old_instance.priority} to {instance.priority}',
                    field='priority',
                    old_value=old_instance.priority,
                    new_value=instance.priority
                )
            
            # Track assignment changes
            if old_instance.assigned_to != instance.assigned_to:
                TicketHistory.objects.create(
                    ticket=instance,
                    action=f'Assigned to {instance.assigned_to.email if instance.assigned_to else "Unassigned"}',
                    field='assigned_to',
                    old_value=str(old_instance.assigned_to.id) if old_instance.assigned_to else None,
                    new_value=str(instance.assigned_to.id) if instance.assigned_to else None
                )
        except Ticket.DoesNotExist:
            pass


@receiver(post_save, sender=Ticket)
def log_ticket_creation(sender, instance, created, **kwargs):
    """
    Log ticket creation and updates, and send WebSocket notifications
    """
    if created:
        try:
            create_audit_log(
                corporation=instance.corporation,
                user=instance.created_by,
                action=f'Ticket {instance.ticket_number} created',
                action_type='create',
                model_name='Ticket',
                content_object=instance
            )
        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"Error creating audit log for ticket: {e}")
        
        # Send confirmation email (async, with fallback)
        try:
            from .tasks import send_ticket_confirmation_email
            send_ticket_confirmation_email.delay(instance.id)
        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"Error sending ticket confirmation email (Celery/Redis may not be available): {e}")
            # Fallback: try to send synchronously if Celery is not available
            try:
                from .tasks import send_ticket_confirmation_email_sync
                send_ticket_confirmation_email_sync(instance.id)
            except Exception as sync_error:
                logger.warning(f"Error sending ticket confirmation email synchronously: {sync_error}")
        
        # Send WebSocket notification for new ticket
        send_ticket_notification(instance, 'ticket_created')
    else:
        # Send WebSocket notification for ticket update
        send_ticket_notification(instance, 'ticket_update')
    
    # Update resolved_at when status changes to resolved
    if instance.status == 'resolved' and not instance.resolved_at:
        instance.resolved_at = timezone.now()
        instance.save(update_fields=['resolved_at'])


def send_ticket_notification(ticket, notification_type):
    """
    Send WebSocket notification to corporation group
    """
    try:
        channel_layer = get_channel_layer()
        if channel_layer:
            corporation_code = str(ticket.corporation.code)
            group_name = f'tickets_{corporation_code}'
            
            # Serialize ticket data
            from .serializers import TicketSerializer
            serializer = TicketSerializer(ticket)
            
            async_to_sync(channel_layer.group_send)(
                group_name,
                {
                    'type': notification_type,
                    'data': serializer.data
                }
            )
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(f"Error sending WebSocket notification: {e}")


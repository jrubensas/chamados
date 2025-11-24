"""
Celery tasks for tickets app
"""
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from .models import Ticket


@shared_task
def send_ticket_confirmation_email(ticket_id):
    """
    Send confirmation email when ticket is created (async via Celery)
    """
    try:
        ticket = Ticket.objects.get(id=ticket_id)
        
        subject = f'Ticket Criado: {ticket.ticket_number}'
        message = f"""
        Olá {ticket.customer_name},
        
        Seu ticket foi criado com sucesso!
        
        Número do Ticket: {ticket.ticket_number}
        Título: {ticket.title}
        Status: {ticket.get_status_display()}
        Prioridade: {ticket.get_priority_display()}
        
        Você receberá atualizações sobre este ticket por email.
        
        Atenciosamente,
        Equipe de Suporte
        """
        
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[ticket.customer_email],
            fail_silently=True,  # Don't raise exception if email fails
        )
    except Ticket.DoesNotExist:
        pass
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(f"Error sending ticket confirmation email: {e}")


def send_ticket_confirmation_email_sync(ticket_id):
    """
    Send confirmation email when ticket is created (synchronous fallback)
    """
    try:
        ticket = Ticket.objects.get(id=ticket_id)
        
        subject = f'Ticket Criado: {ticket.ticket_number}'
        message = f"""
        Olá {ticket.customer_name},
        
        Seu ticket foi criado com sucesso!
        
        Número do Ticket: {ticket.ticket_number}
        Título: {ticket.title}
        Status: {ticket.get_status_display()}
        Prioridade: {ticket.get_priority_display()}
        
        Você receberá atualizações sobre este ticket por email.
        
        Atenciosamente,
        Equipe de Suporte
        """
        
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[ticket.customer_email],
            fail_silently=True,  # Don't raise exception if email fails
        )
    except Ticket.DoesNotExist:
        pass
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(f"Error sending ticket confirmation email synchronously: {e}")


@shared_task
def process_email_tickets(corporation_id):
    """
    Process emails and create tickets
    This would integrate with IMAP to fetch emails
    """
    # Implementation would go here
    pass


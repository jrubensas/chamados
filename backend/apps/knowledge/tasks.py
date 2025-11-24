"""
Celery tasks for knowledge app
"""
from celery import shared_task
from .models import KnowledgeBase
from apps.tickets.models import Ticket


@shared_task
def generate_knowledge_from_ticket(ticket_id):
    """
    Generate knowledge base article from closed ticket
    """
    try:
        ticket = Ticket.objects.get(id=ticket_id)
        
        if ticket.status != 'closed':
            return
        
        # Create knowledge base article
        summary = f"""
        Problema: {ticket.title}
        
        Descrição: {ticket.description}
        
        Solução: {ticket.comments.filter(is_internal=False).last().comment if ticket.comments.filter(is_internal=False).exists() else 'Solução aplicada'}
        """
        
        knowledge = KnowledgeBase.objects.create(
            corporation=ticket.corporation,
            title=f"Como resolver: {ticket.title}",
            content=ticket.description,
            summary=summary.strip(),
            created_by=ticket.assigned_to or ticket.created_by,
            is_approved=False,
            is_published=False
        )
        
        # Link ticket to knowledge
        knowledge.related_tickets.add(ticket)
        
        # Link knowledge to ticket
        ticket.knowledge_base = knowledge
        ticket.save()
        
        return knowledge.id
    except Ticket.DoesNotExist:
        pass



"""
Django management command to fix ticket status for tickets with comments
"""
from django.core.management.base import BaseCommand
from apps.tickets.models import Ticket, TicketStatus, TicketHistory, TicketComment


class Command(BaseCommand):
    help = 'Atualiza o status de tickets que têm comentários mas estão ainda em "open" para "in_progress"'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Mostra quais tickets seriam atualizados sem fazer alterações',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        
        # Buscar tickets que estão em "open" mas têm comentários
        tickets_to_fix = Ticket.objects.filter(
            status=TicketStatus.OPEN,
            is_deleted=False
        ).exclude(comments__isnull=True).distinct()
        
        # Filtrar apenas os que realmente têm comentários não deletados
        tickets_with_comments = []
        for ticket in tickets_to_fix:
            if ticket.comments.filter(is_deleted=False).exists():
                tickets_with_comments.append(ticket)
        
        if not tickets_with_comments:
            self.stdout.write(
                self.style.SUCCESS('Nenhum ticket encontrado que precise ser corrigido.')
            )
            return
        
        self.stdout.write(
            self.style.WARNING(f'Encontrados {len(tickets_with_comments)} tickets com comentários que estão em "open".')
        )
        
        if dry_run:
            self.stdout.write(self.style.WARNING('Modo DRY-RUN - Nenhuma alteração será feita:'))
            for ticket in tickets_with_comments:
                comment_count = ticket.comments.filter(is_deleted=False).count()
                self.stdout.write(
                    f'  - {ticket.ticket_number}: {ticket.title} ({comment_count} comentário(s))'
                )
            return
        
        updated_count = 0
        for ticket in tickets_with_comments:
            old_status = ticket.status
            ticket.status = 'in_progress'  # Direct string value
            ticket.save()
            
            # Criar entrada no histórico
            TicketHistory.objects.create(
                ticket=ticket,
                user=None,  # Sistema
                action='Status automaticamente corrigido de open para in_progress (ticket tinha comentários)',
                field='status',
                old_value=str(old_status),
                new_value='in_progress'
            )
            
            updated_count += 1
            self.stdout.write(
                self.style.SUCCESS(f'✓ {ticket.ticket_number} atualizado para "in_progress"')
            )
        
        self.stdout.write(
            self.style.SUCCESS(f'\n✅ {updated_count} ticket(s) atualizado(s) com sucesso!')
        )


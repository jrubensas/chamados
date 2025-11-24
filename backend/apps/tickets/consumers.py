"""
WebSocket consumers for real-time ticket updates
"""
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import UntypedToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.conf import settings
from apps.corporations.models import Corporation

User = get_user_model()


class TicketConsumer(AsyncWebsocketConsumer):
    """
    Consumer para notificações de tickets em tempo real
    """
    
    async def connect(self):
        """
        Conecta o cliente WebSocket e adiciona ao grupo da corporação
        """
        import logging
        logger = logging.getLogger(__name__)
        
        # Obter token da query string
        query_string = self.scope.get('query_string', b'').decode()
        token = None
        
        # Tentar obter token da query string
        if 'token=' in query_string:
            token = query_string.split('token=')[1].split('&')[0]
            logger.info(f"Token obtido da query string: {token[:20]}...")
        else:
            # Tentar obter do header
            headers = dict(self.scope.get('headers', []))
            auth_header = headers.get(b'authorization', b'').decode()
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
                logger.info(f"Token obtido do header: {token[:20]}...")
        
        if not token:
            logger.warning("WebSocket connection rejected: no token provided")
            await self.close()
            return
        
        # Validar token JWT
        try:
            UntypedToken(token)
            # Obter dados do token validado
            from rest_framework_simplejwt.tokens import AccessToken
            access_token = AccessToken(token)
            user_id = access_token.get('user_id')
            
            if not user_id:
                await self.close()
                return
            
            # Obter usuário e corporação
            user = await self.get_user(user_id)
            if not user:
                logger.warning(f"WebSocket connection rejected: user {user_id} not found")
                await self.close()
                return
            
            corporation = await self.get_corporation(user)
            if not corporation:
                logger.warning(f"WebSocket connection rejected: user {user_id} has no active corporation")
                await self.close()
                return
            
            # Adicionar ao grupo da corporação
            self.corporation_code = str(corporation.code)
            self.room_group_name = f'tickets_{self.corporation_code}'
            
            logger.info(f"WebSocket connecting user {user_id} to corporation {self.corporation_code}")
            
            await self.channel_layer.group_add(
                self.room_group_name,
                self.channel_name
            )
            
            await self.accept()
            logger.info(f"WebSocket connected successfully for user {user_id}")
            
        except (InvalidToken, TokenError, Exception) as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"WebSocket authentication error: {e}", exc_info=True)
            await self.close()
    
    async def disconnect(self, close_code):
        """
        Remove o cliente do grupo quando desconecta
        """
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
    
    async def receive(self, text_data):
        """
        Recebe mensagens do cliente (não usado no momento)
        """
        pass
    
    async def ticket_update(self, event):
        """
        Envia atualização de ticket para o cliente
        """
        await self.send(text_data=json.dumps({
            'type': 'ticket_update',
            'data': event['data']
        }))
    
    async def ticket_created(self, event):
        """
        Envia notificação de ticket criado para o cliente
        """
        await self.send(text_data=json.dumps({
            'type': 'ticket_created',
            'data': event['data']
        }))
    
    @database_sync_to_async
    def get_user(self, user_id):
        """Obter usuário do banco de dados"""
        try:
            return User.objects.get(id=user_id)
        except User.DoesNotExist:
            return None
    
    @database_sync_to_async
    def get_corporation(self, user):
        """Obter corporação ativa do usuário"""
        try:
            from apps.accounts.models import UserCorporation
            user_corp = UserCorporation.objects.filter(
                user=user,
                is_active=True
            ).select_related('corporation').first()
            return user_corp.corporation if user_corp else None
        except Exception as e:
            print(f"Error getting corporation: {e}")
            return None


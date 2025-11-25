# WebSockets - Atualizações em Tempo Real

## ✅ Implementação Concluída

O sistema agora usa **WebSockets** para enviar atualizações em tempo real do backend para o frontend, eliminando a necessidade de polling.

## 📦 Dependências Instaladas

- `channels==4.0.0` - Framework Django para WebSockets
- `channels-redis==4.2.0` - Backend Redis para Channels
- `daphne==4.1.0` - Servidor ASGI para WebSockets
- `PyJWT==2.8.0` - Validação de tokens JWT

## 🔧 Configuração

### Backend

1. **Redis deve estar rodando** (necessário para Channels):
   ```bash
   # Verificar se Redis está acessível
   redis-cli -h 172.22.229.33 -p 6379 ping
   ```

2. **Variáveis de ambiente** (adicionar ao `.env`):
   ```env
   REDIS_HOST=172.22.229.33
   REDIS_PORT=6379
   ```

3. **Iniciar servidor com Daphne** (recomendado para WebSockets):
   ```bash
   cd backend
   source venv/bin/activate
   daphne -b 0.0.0.0 -p 8000 config.asgi:application
   ```

   Ou usar o script atualizado:
   ```bash
   ./START_SERVICES.sh
   ```
   O script detecta automaticamente se Daphne está disponível e o usa.

### Frontend

O frontend já está configurado para conectar automaticamente ao WebSocket quando a tela de tickets é aberta.

## 🔌 Endpoint WebSocket

```
ws://172.22.229.33:8000/ws/tickets/?token=<JWT_TOKEN>
```

- O token JWT é obtido automaticamente do `AsyncStorage`
- A conexão é validada no backend
- Usuários são agrupados por corporação (isolamento de dados)

## 📡 Notificações

### Tipos de Notificação

1. **`ticket_created`**: Quando um novo ticket é criado
   - O ticket é adicionado automaticamente no topo da lista

2. **`ticket_update`**: Quando um ticket existente é atualizado
   - O ticket na lista é atualizado automaticamente

### Como Funciona

1. Backend detecta mudanças em tickets via **Django Signals**
2. Signal envia notificação para o grupo da corporação via Channel Layer
3. WebSocket Consumer distribui a notificação para todos os clientes conectados
4. Frontend recebe a notificação e atualiza a interface

## 🚀 Vantagens

- ✅ **Eficiência**: Sem requisições periódicas desnecessárias
- ✅ **Tempo Real**: Atualizações instantâneas
- ✅ **Escalabilidade**: Menos carga no servidor
- ✅ **Economia**: Menos tráfego de rede

## 🔍 Verificação

### Testar Conexão WebSocket

1. Abra o console do navegador (F12)
2. Verifique mensagens de conexão:
   ```
   WebSocket connected
   ```

3. Crie ou atualize um ticket
4. Verifique que a lista é atualizada automaticamente sem recarregar

### Troubleshooting

**Redis não está acessível:**
```bash
# Verificar se Redis está rodando
docker ps | grep redis
# ou
redis-cli ping
```

**WebSocket não conecta:**
- Verifique se o token JWT está válido
- Verifique se o servidor está rodando com Daphne
- Verifique os logs: `tail -f /tmp/django_server.log`

**Notificações não chegam:**
- Verifique se o Redis está acessível
- Verifique se o Channel Layer está configurado corretamente
- Verifique os logs do backend para erros

## 📝 Notas

- O sistema funciona mesmo sem Redis, mas as notificações em tempo real não funcionarão
- O `runserver` do Django também suporta WebSockets, mas Daphne é recomendado para produção
- As notificações são isoladas por corporação (segurança)



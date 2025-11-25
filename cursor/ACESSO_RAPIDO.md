# 🚀 Acesso Rápido - Sistema de Tickets

## ✅ Serviços Ativos

### Servidor Django
**Status**: ✅ **RODANDO**

## 🌐 URLs para Acessar

### 1. Swagger UI (Documentação Interativa)
**http://172.22.229.33:8000/api/docs/**

- Interface visual para testar todas as APIs
- Permite fazer requisições diretamente do navegador
- Documentação completa de todos os endpoints

### 2. Admin Django
**http://172.22.229.33:8000/admin/**

- Painel administrativo completo
- Gerenciar corporações, usuários, tickets, etc.
- **Primeiro acesso**: Criar superusuário (veja abaixo)

### 3. API Endpoints

- **Autenticação**: http://172.22.229.33:8000/api/v1/auth/
- **Tickets**: http://172.22.229.33:8000/api/v1/tickets/
- **Knowledge**: http://172.22.229.33:8000/api/v1/knowledge/
- **Corporations**: http://172.22.229.33:8000/api/v1/corporations/
- **Audit**: http://172.22.229.33:8000/api/v1/audit/

## 🔑 Primeiro Acesso

### Criar Superusuário

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py createsuperuser
```

Depois acesse: http://172.22.229.33:8000/admin/

## 📝 Testar a API

### Via Swagger UI (Recomendado)
1. Acesse: http://172.22.229.33:8000/api/docs/
2. Clique em qualquer endpoint
3. Clique em "Try it out"
4. Preencha os dados
5. Clique em "Execute"

### Via cURL

```bash
# Testar endpoint de registro
curl -X POST http://172.22.229.33:8000/api/v1/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "username": "admin",
    "first_name": "Admin",
    "last_name": "User",
    "password": "senha123",
    "password_confirm": "senha123",
    "corporation_name": "Minha Empresa",
    "corporation_email": "contato@empresa.com"
  }'
```

## 🔧 Comandos Úteis

### Ver logs do servidor
```bash
tail -f /tmp/django_server.log
```

### Parar servidor
```bash
pkill -f "manage.py runserver"
```

### Reiniciar servidor
```bash
/home/user/Test_001/START_SERVICES.sh
```

### Verificar status
```bash
curl http://172.22.229.33:8000/api/docs/
```

## ⚠️ Nota Importante

O sistema está usando **SQLite** temporariamente. Para produção, configure PostgreSQL.

## 🎯 Próximos Passos

1. ✅ Acessar Swagger UI e explorar as APIs
2. ✅ Criar superusuário
3. ✅ Acessar admin e criar dados de teste
4. ✅ Testar criação de tickets via API
5. ⏭️ Iniciar frontend (opcional)

**Tudo pronto para uso! 🎉**



# 🎯 Primeiros Passos - Sistema de Tickets

## ✅ O que já está pronto

- ✅ Servidor Django rodando
- ✅ Banco de dados configurado (SQLite)
- ✅ Migrations aplicadas
- ✅ Superusuário criado
- ✅ Dados de teste criados

## 🔑 Credenciais de Acesso

### Superusuário (Admin)
- **Email**: admin@ticketsystem.com
- **Username**: admin
- **Password**: admin123
- **Acesso**: http://172.22.229.33:8000/admin/

### Usuário Agente (Teste)
- **Email**: agente@example.com
- **Username**: agente
- **Password**: agente123
- **Corporação**: 10000

## 🌐 Acessar o Sistema

### 1. Swagger UI (Recomendado para começar)
**http://172.22.229.33:8000/api/docs/**

Aqui você pode:
- Ver todas as APIs disponíveis
- Testar endpoints diretamente
- Ver exemplos de requisições
- Fazer login e testar funcionalidades

### 2. Admin Django
**http://172.22.229.33:8000/admin/**

Login com:
- Email: admin@ticketsystem.com
- Password: admin123

### 3. API Endpoints

#### Autenticação
```bash
# Login
POST http://172.22.229.33:8000/api/v1/auth/login/
{
  "email": "agente@example.com",
  "password": "agente123",
  "corporation_code": 10000
}
```

#### Tickets
```bash
# Listar tickets
GET http://172.22.229.33:8000/api/v1/tickets/
Headers: X-Corporation-Code: 10000
Authorization: Bearer <token>
```

## 📝 Testar Funcionalidades

### 1. Criar um Ticket via API

No Swagger UI (http://172.22.229.33:8000/api/docs/):

1. Faça login primeiro:
   - Endpoint: `/api/v1/auth/login/`
   - Body:
     ```json
     {
       "email": "agente@example.com",
       "password": "agente123",
       "corporation_code": 10000
     }
     ```
   - Copie o `access` token retornado

2. Autorize no Swagger:
   - Clique em "Authorize" (cadeado no topo)
   - Cole: `Bearer <seu_token>`
   - Clique em "Authorize"

3. Criar ticket:
   - Endpoint: `/api/v1/tickets/`
   - Adicione header: `X-Corporation-Code: 10000`
   - Body:
     ```json
     {
       "title": "Meu primeiro ticket",
       "description": "Descrição do problema",
       "priority": "medium",
       "customer_name": "Cliente Teste",
       "customer_email": "cliente@example.com",
       "source": "agent"
     }
     ```

### 2. Criar Ticket via Link Público

**URL**: http://172.22.229.33:8000/api/v1/public/tickets/create/demo-product/

```bash
curl -X POST http://172.22.229.33:8000/api/v1/public/tickets/create/demo-product/ \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Cliente Externo",
    "customer_email": "cliente@externo.com",
    "description": "Problema com o produto"
  }'
```

### 3. Acessar Admin e Gerenciar

1. Acesse: http://172.22.229.33:8000/admin/
2. Login: admin@ticketsystem.com / admin123
3. Explore:
   - Corporações
   - Usuários
   - Tickets
   - Base de Conhecimento

## 🚀 Iniciar Frontend (Opcional)

```bash
cd /home/user/Test_001/frontend
./start_frontend.sh
```

Ou manualmente:
```bash
cd /home/user/Test_001/frontend
npm install  # se ainda não instalou
npm start
```

## 📊 Dados de Teste Disponíveis

- **Corporação**: Código 10000 - "Corporação de Demonstração"
- **Usuário Agente**: agente@example.com
- **Tags**: Bug, Feature, Suporte
- **Fila**: "Fila Principal"
- **Produto**: "Produto Demo" (link: demo-product)

## 🔧 Comandos Úteis

### Ver logs do servidor
```bash
tail -f /tmp/django_server.log
```

### Criar mais dados de teste
```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 scripts/create_test_data.py
```

### Reiniciar servidor
```bash
/home/user/Test_001/START_SERVICES.sh
```

## 🎯 Próximas Ações Recomendadas

1. ✅ **Explorar Swagger UI** - Testar todas as APIs
2. ✅ **Acessar Admin** - Ver dados criados
3. ✅ **Criar um ticket** - Testar fluxo completo
4. ⏭️ **Iniciar frontend** - Ver interface visual
5. ⏭️ **Configurar PostgreSQL** - Para produção

## ⚠️ Importante

- **Altere a senha do admin** após o primeiro login!
- O sistema está usando SQLite (temporário)
- Para produção, configure PostgreSQL e MinIO

**Tudo pronto para começar a usar! 🎉**



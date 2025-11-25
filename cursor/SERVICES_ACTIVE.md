# ✅ Serviços Ativos

## 🚀 Servidor Django

**Status**: ✅ **RODANDO**

- **URL Base**: http://172.22.229.33:8000
- **API**: http://172.22.229.33:8000/api/v1/
- **Swagger UI**: http://172.22.229.33:8000/api/docs/
- **ReDoc**: http://172.22.229.33:8000/api/redoc/
- **Admin**: http://172.22.229.33:8000/admin/

## 📋 Próximos Passos

### 1. Criar Superusuário (se ainda não criado)

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py createsuperuser
```

### 2. Acessar a Aplicação

1. **Swagger UI** (Documentação Interativa):
   - http://172.22.229.33:8000/api/docs/
   - Permite testar todas as APIs diretamente no navegador

2. **Admin Django**:
   - http://172.22.229.33:8000/admin/
   - Faça login com o superusuário criado

3. **API Endpoints**:
   - http://172.22.229.33:8000/api/v1/auth/ - Autenticação
   - http://172.22.229.33:8000/api/v1/tickets/ - Tickets
   - http://172.22.229.33:8000/api/v1/knowledge/ - Base de Conhecimento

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

### Verificar se está rodando
```bash
curl http://172.22.229.33:8000/api/docs/
```

## ⚠️ Nota

O sistema está usando **SQLite** temporariamente porque o PostgreSQL não está disponível. Para usar PostgreSQL, você precisará:

1. Instalar Docker/Docker Compose, ou
2. Instalar PostgreSQL localmente, ou
3. Configurar conexão com PostgreSQL remoto

Para produção, recomenda-se usar PostgreSQL.

## 🎯 Testar a API

Você pode testar a API diretamente no Swagger UI:
1. Acesse: http://172.22.229.33:8000/api/docs/
2. Clique em "Try it out" em qualquer endpoint
3. Preencha os parâmetros
4. Clique em "Execute"



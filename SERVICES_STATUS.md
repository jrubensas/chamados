# Status dos Serviços

## 🚀 Serviços Ativos

### Backend Django
- **Status**: ✅ Rodando
- **URL**: http://172.22.229.33:8000
- **Admin**: http://172.22.229.33:8000/admin
- **API Docs**: http://172.22.229.33:8000/api/docs/

### PostgreSQL
- **Status**: ✅ Rodando (Docker)
- **Porta**: 5432
- **Host**: 172.22.229.33

### Redis
- **Status**: ✅ Rodando (Docker)
- **Porta**: 6379
- **Host**: 172.22.229.33

### MinIO
- **Status**: ✅ Rodando (Docker)
- **API**: http://172.22.229.33:9000
- **Console**: http://172.22.229.33:9001
- **Credenciais**: minioadmin / minioadmin

## 📋 URLs Importantes

- **Frontend**: http://172.22.229.33:3000 (quando iniciado)
- **API Base**: http://172.22.229.33:8000/api/v1/
- **Swagger UI**: http://172.22.229.33:8000/api/docs/
- **ReDoc**: http://172.22.229.33:8000/api/redoc/

## 🔧 Comandos Úteis

### Ver logs do Django
```bash
tail -f /tmp/django_server.log
```

### Parar servidor Django
```bash
pkill -f "manage.py runserver"
```

### Reiniciar serviços Docker
```bash
cd /home/user/Test_001
docker-compose restart
```

### Ver status de todos os serviços
```bash
docker-compose ps
```

## ⚠️ Próximos Passos

1. Criar superusuário (se ainda não criado):
   ```bash
   cd /home/user/Test_001/backend
   source venv/bin/activate
   python3 manage.py createsuperuser
   ```

2. Iniciar frontend (opcional):
   ```bash
   cd /home/user/Test_001/frontend
   npm install
   npm start
   ```

3. Acessar o admin e criar dados de teste



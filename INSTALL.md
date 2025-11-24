# Guia de Instalação - IP 172.22.229.33

## Configuração Inicial

### 1. Preparar Ambiente

```bash
cd /home/user/Test_001/backend
chmod +x scripts/*.sh
chmod +x runserver.sh start_celery.sh
```

### 2. Executar Setup Automatizado

```bash
cd /home/user/Test_001/backend
./scripts/setup.sh
```

Este script irá:
- Criar ambiente virtual
- Instalar dependências
- Criar arquivo .env
- Criar migrations
- Aplicar migrations
- Criar diretórios necessários

### 3. Configurar Variáveis de Ambiente

Edite o arquivo `.env`:

```bash
cd /home/user/Test_001/backend
nano .env
```

**Importante**: Ajuste as seguintes variáveis para o IP 172.22.229.33:

```env
ALLOWED_HOSTS=localhost,127.0.0.1,172.22.229.33
MINIO_ENDPOINT=172.22.229.33:9000
CELERY_BROKER_URL=redis://172.22.229.33:6379/0
CELERY_RESULT_BACKEND=redis://172.22.229.33:6379/0
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006,http://172.22.229.33:3000,http://172.22.229.33:19006
```

### 4. Iniciar Serviços com Docker

```bash
cd /home/user/Test_001
docker-compose up -d
```

Isso iniciará:
- PostgreSQL na porta 5432
- Redis na porta 6379
- MinIO nas portas 9000 (API) e 9001 (Console)

### 5. Criar Superusuário

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
python manage.py createsuperuser
```

### 6. Iniciar Servidor Django

```bash
cd /home/user/Test_001/backend
./runserver.sh
```

O servidor estará disponível em: **http://172.22.229.33:8000**

### 7. Iniciar Celery Worker (Opcional)

Em outro terminal:

```bash
cd /home/user/Test_001/backend
./start_celery.sh
```

## Acessos

- **Admin Django**: http://172.22.229.33:8000/admin
- **API Docs (Swagger)**: http://172.22.229.33:8000/api/docs/
- **API Docs (ReDoc)**: http://172.22.229.33:8000/api/redoc/
- **MinIO Console**: http://172.22.229.33:9001
  - Usuário: minioadmin
  - Senha: minioadmin

## Frontend

### Configuração

O frontend já está configurado para usar o IP 172.22.229.33. Para iniciar:

```bash
cd /home/user/Test_001/frontend
npm install
npm start
```

## Verificação

### Testar API

```bash
curl http://172.22.229.33:8000/api/v1/public/tickets/create/test-link/
```

### Verificar Serviços

```bash
# PostgreSQL
psql -h 172.22.229.33 -U postgres -d ticket_system

# Redis
redis-cli -h 172.22.229.33 ping

# MinIO
curl http://172.22.229.33:9000/minio/health/live
```

## Troubleshooting

### Erro de Conexão

Se houver problemas de conexão, verifique:

1. **Firewall**: Certifique-se de que as portas estão abertas:
   - 8000 (Django)
   - 5432 (PostgreSQL)
   - 6379 (Redis)
   - 9000, 9001 (MinIO)

2. **Docker**: Verifique se os containers estão rodando:
   ```bash
   docker-compose ps
   ```

3. **Logs**: Verifique os logs:
   ```bash
   docker-compose logs
   ```

### Erro de Migrations

Se houver problemas com migrations:

```bash
cd /home/user/Test_001/backend
python manage.py makemigrations
python manage.py migrate
```

### Erro de MinIO

Certifique-se de que o MinIO está acessível:

```bash
curl http://172.22.229.33:9000/minio/health/live
```

Se não responder, reinicie o container:

```bash
docker-compose restart minio
```

## Próximos Passos

1. Configure o email no `.env` para envio de notificações
2. Configure reCAPTCHA no `.env` para proteção contra bots
3. Crie corporações e usuários através do admin
4. Configure produtos para links públicos
5. Configure filas e tags para organização



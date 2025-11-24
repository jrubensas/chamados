# Quick Start - IP 172.22.229.33

## Setup Rápido (5 minutos)

### 1. Backend

```bash
cd /home/user/Test_001/backend

# Executar setup automatizado
./scripts/setup.sh

# Editar .env (ajustar IPs se necessário)
nano .env

# Criar superusuário
source venv/bin/activate
python3 manage.py createsuperuser

# Iniciar servidor
./runserver.sh
```

### 2. Serviços (Docker)

```bash
cd /home/user/Test_001
docker-compose up -d
```

### 3. Frontend

```bash
cd /home/user/Test_001/frontend
npm install
npm start
```

## URLs Importantes

- **API**: http://172.22.229.33:8000/api/v1/
- **Admin**: http://172.22.229.33:8000/admin
- **Swagger**: http://172.22.229.33:8000/api/docs/
- **MinIO Console**: http://172.22.229.33:9001

## Primeiro Acesso

1. Acesse o admin: http://172.22.229.33:8000/admin
2. Faça login com o superusuário criado
3. Crie uma corporação ou use o registro público
4. Configure produtos, filas e tags

## Comandos Úteis

```bash
# Ver logs do Django
tail -f logs/django.log

# Ver containers Docker
docker-compose ps

# Reiniciar serviços
docker-compose restart

# Parar serviços
docker-compose down

# Criar migrations
python3 manage.py makemigrations

# Aplicar migrations
python3 manage.py migrate

# Shell do Django
python3 manage.py shell
```

## Troubleshooting Rápido

**Erro de conexão?**
- Verifique se os serviços estão rodando: `docker-compose ps`
- Verifique firewall nas portas: 8000, 5432, 6379, 9000, 9001

**Erro de migrations?**
```bash
python3 manage.py makemigrations
python3 manage.py migrate
```

**Erro de permissões?**
```bash
chmod +x scripts/*.sh
chmod +x runserver.sh start_celery.sh
```



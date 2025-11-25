# Guia de Configuração

## Pré-requisitos

- Python 3.11+
- Node.js 18+
- PostgreSQL 14+
- Docker e Docker Compose (opcional)

## Configuração do Backend

### 1. Ambiente Virtual

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
```

### 2. Instalar Dependências

```bash
pip install -r requirements.txt
```

### 3. Configurar Variáveis de Ambiente

Copie o arquivo `env.example` para `.env` e configure:

```bash
cp env.example .env
```

Edite o `.env` com suas configurações.

### 4. Banco de Dados

#### Opção 1: Docker Compose (Recomendado)

```bash
cd ..
docker-compose up -d db redis minio
```

#### Opção 2: Instalação Manual

Instale PostgreSQL, Redis e MinIO manualmente.

### 5. Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Criar Superusuário

```bash
python manage.py createsuperuser
```

### 7. Executar Servidor

```bash
python manage.py runserver
```

### 8. Celery Worker (Opcional)

Em outro terminal:

```bash
celery -A config.celery worker --loglevel=info
```

## Configuração do Frontend

### 1. Instalar Dependências

```bash
cd frontend
npm install
```

### 2. Configurar API URL

Edite `src/services/api.ts` e ajuste a `API_BASE_URL` se necessário.

### 3. Executar

```bash
# Web
npm start
# ou
npm run web

# Android
npm run android

# iOS
npm run ios
```

## Primeiros Passos

1. Acesse o admin: http://localhost:8000/admin
2. Crie uma corporação ou use o registro público
3. Configure produtos para links públicos
4. Configure filas e tags
5. Crie usuários e atribua permissões

## Troubleshooting

### Erro de Conexão com Banco

Verifique se o PostgreSQL está rodando e as credenciais no `.env` estão corretas.

### Erro de MinIO

Certifique-se de que o MinIO está rodando e acessível na porta 9000.

### Erro de CORS

Verifique `CORS_ALLOWED_ORIGINS` no `.env` e inclua a URL do frontend.

### Erro de Migrations

```bash
python manage.py makemigrations --empty <app_name>
python manage.py migrate
```

## Desenvolvimento

### Estrutura de Testes

```bash
pytest
```

### Formatação de Código

```bash
black .
isort .
```

### Linting

```bash
flake8 .
```



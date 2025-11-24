#!/bin/bash
# Script de setup completo

set -e

echo "=== Setup do Sistema de Tickets ==="

# Verificar Python
if ! command -v python3 &> /dev/null; then
    echo "Python 3 não encontrado. Instale Python 3.11+"
    exit 1
fi

# Criar ambiente virtual se não existir
if [ ! -d "venv" ]; then
    echo "Criando ambiente virtual..."
    python3 -m venv venv
fi

# Ativar ambiente virtual
echo "Ativando ambiente virtual..."
source venv/bin/activate

# Instalar dependências
echo "Instalando dependências..."
pip install --upgrade pip
pip install -r requirements.txt

# Verificar se .env existe
if [ ! -f ".env" ]; then
    echo "Criando arquivo .env a partir de env.example..."
    cp env.example .env
    echo "IMPORTANTE: Edite o arquivo .env com suas configurações!"
fi

# Criar migrations
echo "Criando migrations..."
python3 manage.py makemigrations

# Aplicar migrations
echo "Aplicando migrations..."
python3 manage.py migrate

# Coletar arquivos estáticos
echo "Coletando arquivos estáticos..."
python3 manage.py collectstatic --noinput

# Criar diretórios necessários
mkdir -p logs
mkdir -p media

echo ""
echo "=== Setup concluído! ==="
echo ""
echo "Próximos passos:"
echo "1. Edite o arquivo .env com suas configurações"
echo "2. Crie um superusuário: python3 manage.py createsuperuser"
echo "3. Inicie o servidor: python3 manage.py runserver 0.0.0.0:8000"
echo "4. Acesse: http://172.22.229.33:8000/admin"


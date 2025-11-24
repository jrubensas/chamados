#!/bin/bash
# Script para executar testes

set -e

echo "=== Executando Testes ==="

# Ativar ambiente virtual se existir
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Verificar se pytest está instalado
if ! python3 -c "import pytest" 2>/dev/null; then
    echo "Instalando dependências de teste..."
    pip install -r requirements.txt
fi

# Executar testes
echo "Executando testes do backend..."
python3 -m pytest apps/ -v --tb=short --cov=apps --cov-report=term-missing

echo ""
echo "=== Testes Concluídos ==="



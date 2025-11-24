#!/bin/bash
# Script para instalar dependências de teste

set -e

echo "=== Instalando Dependências de Teste ==="

# Ativar ambiente virtual se existir
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Instalar dependências
pip install --upgrade pip
pip install -r requirements.txt

echo ""
echo "=== Dependências Instaladas ==="
echo "Execute: python3 -m pytest apps/ -v"



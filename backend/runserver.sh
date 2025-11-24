#!/bin/bash
# Script para iniciar o servidor Django

echo "=== Iniciando servidor Django ==="

# Ativar ambiente virtual se existir
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Executar servidor em 0.0.0.0 para aceitar conexões externas
python3 manage.py runserver 0.0.0.0:8000


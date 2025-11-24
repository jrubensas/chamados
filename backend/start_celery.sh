#!/bin/bash
# Script para iniciar Celery worker

echo "=== Iniciando Celery Worker ==="

# Ativar ambiente virtual se existir
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Iniciar Celery worker
celery -A config.celery worker --loglevel=info --hostname=worker@%h



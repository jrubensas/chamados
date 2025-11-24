#!/bin/bash
# Script para iniciar todos os serviços

echo "=== Iniciando Serviços do Sistema de Tickets ==="

cd /home/user/Test_001/backend

# Ativar ambiente virtual
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "❌ Ambiente virtual não encontrado. Execute: ./scripts/setup.sh"
    exit 1
fi

# Usar SQLite se PostgreSQL não estiver disponível
export USE_SQLITE=true

# Aplicar migrations
echo "Aplicando migrations..."
python3 manage.py migrate --noinput

# Coletar arquivos estáticos
echo "Coletando arquivos estáticos..."
python3 manage.py collectstatic --noinput 2>/dev/null || true

# Parar servidor anterior se existir
pkill -f "manage.py runserver" 2>/dev/null
sleep 1

# Iniciar servidor
echo "Iniciando servidor Django..."
nohup python3 manage.py runserver 0.0.0.0:8000 > /tmp/django_server.log 2>&1 &
SERVER_PID=$!

sleep 3

# Verificar se está rodando
if ps -p $SERVER_PID > /dev/null; then
    echo "✅ Servidor Django iniciado (PID: $SERVER_PID)"
    echo ""
    echo "=== URLs Disponíveis ==="
    echo "🌐 API: http://172.22.229.33:8000/api/v1/"
    echo "📚 Swagger: http://172.22.229.33:8000/api/docs/"
    echo "🔧 Admin: http://172.22.229.33:8000/admin/"
    echo ""
    echo "Para ver os logs: tail -f /tmp/django_server.log"
    echo "Para parar: pkill -f 'manage.py runserver'"
else
    echo "❌ Erro ao iniciar servidor. Verifique os logs:"
    tail -20 /tmp/django_server.log
    exit 1
fi


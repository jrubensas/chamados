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
export DJANGO_SETTINGS_MODULE=config.settings.development

# Aplicar migrations
echo "Aplicando migrations..."
python3 manage.py migrate --noinput

# Coletar arquivos estáticos
echo "Coletando arquivos estáticos..."
python3 manage.py collectstatic --noinput 2>/dev/null || true

# Parar servidor anterior se existir
pkill -f "manage.py runserver" 2>/dev/null
pkill -f "daphne" 2>/dev/null
sleep 1

# Verificar se Daphne está disponível (para WebSockets)
if command -v daphne &> /dev/null; then
    echo "Iniciando servidor Django com Daphne (suporte a WebSockets)..."
    nohup daphne -b 0.0.0.0 -p 8000 config.asgi:application > /tmp/django_server.log 2>&1 &
    SERVER_PID=$!
    SERVER_TYPE="Daphne (WebSockets)"
else
    echo "Daphne não encontrado, usando runserver (WebSockets podem não funcionar)..."
    echo "Para suporte completo a WebSockets, instale: pip install daphne"
    nohup python3 manage.py runserver 0.0.0.0:8000 > /tmp/django_server.log 2>&1 &
    SERVER_PID=$!
    SERVER_TYPE="runserver"
fi

sleep 3

# Verificar se está rodando
if ps -p $SERVER_PID > /dev/null; then
    echo "✅ Servidor Django iniciado (PID: $SERVER_PID) - $SERVER_TYPE"
    echo ""
    echo "=== URLs Disponíveis ==="
    echo "🌐 API: http://172.22.229.33:8000/api/v1/"
    echo "📚 Swagger: http://172.22.229.33:8000/api/docs/"
    echo "🔧 Admin: http://172.22.229.33:8000/admin/"
    echo "🔌 WebSocket: ws://172.22.229.33:8000/ws/tickets/"
    echo ""
    echo "Para ver os logs: tail -f /tmp/django_server.log"
    if [ "$SERVER_TYPE" = "Daphne (WebSockets)" ]; then
        echo "Para parar: pkill -f 'daphne'"
    else
        echo "Para parar: pkill -f 'manage.py runserver'"
    fi
else
    echo "❌ Erro ao iniciar servidor. Verifique os logs:"
    tail -20 /tmp/django_server.log
    exit 1
fi


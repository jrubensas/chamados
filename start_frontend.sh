#!/bin/bash
# Script para iniciar o frontend

echo "=== Iniciando Frontend ==="

cd /home/user/Test_001/frontend

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

echo "🚀 Iniciando servidor de desenvolvimento..."
echo ""
echo "O frontend estará disponível em:"
echo "  - Web: http://172.22.229.33:19006"
echo "  - Expo DevTools: http://172.22.229.33:19000"
echo ""
echo "Pressione Ctrl+C para parar"
echo ""

npm start



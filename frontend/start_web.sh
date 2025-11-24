#!/bin/bash
# Script para iniciar frontend web

echo "=== Iniciando Frontend Web ==="

cd /home/user/Test_001/frontend

# Verificar dependências
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install --legacy-peer-deps
fi

echo ""
echo "🚀 Iniciando Expo para Web..."
echo ""
echo "O frontend estará disponível em:"
echo "  🌐 Web: http://172.22.229.33:19006"
echo "  📱 Expo DevTools: http://172.22.229.33:19000"
echo ""
echo "Pressione Ctrl+C para parar"
echo ""

# Usar 'lan' para permitir acesso pela rede
EXPO_DEVTOOLS_LISTEN_ADDRESS=172.22.229.33 npx expo start --web --lan



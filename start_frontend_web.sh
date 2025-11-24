#!/bin/bash
# Script para iniciar o frontend React Native para Web

echo "=== Iniciando Frontend React Native (Web) ==="

cd /home/user/Test_001/frontend

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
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

# Iniciar Expo para web no IP específico
npx expo start --web --host 172.22.229.33



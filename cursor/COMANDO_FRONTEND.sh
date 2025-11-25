#!/bin/bash
# Comando completo para iniciar frontend

cd /home/user/Test_001/frontend

echo "=== Instalando dependências web ==="
npm install @expo/metro-runtime@~3.1.3 @expo/webpack-config react-dom --legacy-peer-deps

echo ""
echo "=== Iniciando Expo Web ==="
echo "Aguarde aparecer a URL no terminal..."
echo ""

npx expo start --web --lan



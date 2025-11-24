#!/bin/bash
# Script para iniciar MinIO

echo "🚀 Iniciando MinIO..."

# Verificar se Docker está disponível
if command -v docker &> /dev/null; then
    echo "✅ Docker encontrado"
    
    # Verificar se container já existe
    if docker ps -a | grep -q minio-tickets; then
        echo "📦 Container MinIO já existe, iniciando..."
        docker start minio-tickets
    else
        echo "📦 Criando e iniciando container MinIO..."
        docker run -d \
            --name minio-tickets \
            -p 9000:9000 \
            -p 9001:9001 \
            -e MINIO_ROOT_USER=minioadmin \
            -e MINIO_ROOT_PASSWORD=minioadmin \
            -v $(pwd)/minio_data:/data \
            minio/minio:latest server /data --console-address ":9001"
    fi
    
    echo ""
    echo "✅ MinIO iniciado!"
    echo "🌐 API: http://172.22.229.33:9000"
    echo "🌐 Console: http://172.22.229.33:9001"
    echo "🔑 Login: minioadmin / minioadmin"
    echo ""
    echo "📝 Comandos úteis:"
    echo "   - Ver logs: docker logs -f minio-tickets"
    echo "   - Parar: docker stop minio-tickets"
    echo "   - Status: docker ps | grep minio"
    
elif command -v docker-compose &> /dev/null; then
    echo "✅ Docker Compose encontrado"
    docker-compose up -d minio
    echo ""
    echo "✅ MinIO iniciado via Docker Compose!"
    
else
    echo "❌ Docker não encontrado"
    echo ""
    echo "📋 Opções para instalar Docker:"
    echo "   1. Ubuntu/Debian: sudo apt-get install docker.io docker-compose"
    echo "   2. Ou baixe o binário MinIO diretamente:"
    echo "      wget https://dl.min.io/server/minio/release/linux-amd64/minio"
    echo "      chmod +x minio"
    echo "      MINIO_ROOT_USER=minioadmin MINIO_ROOT_PASSWORD=minioadmin ./minio server ./minio_data --console-address \":9001\""
    echo ""
    echo "💡 O sistema funcionará com armazenamento local até MinIO estar disponível"
fi



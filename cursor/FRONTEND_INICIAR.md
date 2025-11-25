# 🚀 Como Iniciar o Frontend React Native

## ⚠️ Importante

O Expo precisa ser iniciado de forma específica para aceitar conexões externas.

## 📋 Passo a Passo

### 1. Instalar Dependências (Primeira Vez)

```bash
cd /home/user/Test_001/frontend
npm install --legacy-peer-deps
```

### 2. Iniciar Frontend Web

**Opção A: Script Automatizado**
```bash
/home/user/Test_001/frontend/start_web.sh
```

**Opção B: Manual**
```bash
cd /home/user/Test_001/frontend
EXPO_DEVTOOLS_LISTEN_ADDRESS=172.22.229.33 npx expo start --web --lan
```

**Opção C: Apenas Web (Mais Simples)**
```bash
cd /home/user/Test_001/frontend
npx expo start --web
```

Depois acesse pelo IP que aparecer no terminal.

### 3. Acessar

Após iniciar, o Expo mostrará URLs como:
- **Web**: http://172.22.229.33:19006 (ou porta similar)
- **Expo DevTools**: http://172.22.229.33:19000

## 🌐 URLs de Acesso

Após iniciar, você verá no terminal algo como:

```
Metro waiting on exp://172.22.229.33:8081
```

Acesse:
- **Web**: http://172.22.229.33:19006
- **DevTools**: http://172.22.229.33:19000

## 📱 Para Mobile (Android/iOS)

1. Instale o app **Expo Go** no celular
2. Inicie o frontend:
   ```bash
   cd /home/user/Test_001/frontend
   npx expo start --lan
   ```
3. Escaneie o QR code que aparecer no terminal
4. A aplicação abrirá no Expo Go

## 🔧 Troubleshooting

### Erro de dependências
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Porta em uso
```bash
# Verificar
lsof -ti:19006
# Matar
lsof -ti:19006 | xargs kill -9
```

### Limpar cache
```bash
npx expo start -c
```

### Ver logs
```bash
tail -f /tmp/expo_web.log
```

## ✅ Verificar se Está Rodando

```bash
# Ver processos
ps aux | grep expo

# Testar acesso
curl http://172.22.229.33:19006
```

## 🎯 Próximo Passo

Após iniciar o frontend, acesse a URL que aparecer no terminal!



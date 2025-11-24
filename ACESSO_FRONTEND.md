# 🌐 Acesso ao Frontend React Native

## ✅ Frontend Configurado

O frontend React Native está configurado para funcionar em:
- ✅ **Web** (Navegador) - http://172.22.229.33:19006
- ✅ **Android** (via Expo Go)
- ✅ **iOS** (via Expo Go)

## 🚀 Como Iniciar o Frontend

### Método Rápido (Recomendado)

Execute no terminal:

```bash
cd /home/user/Test_001/frontend
npx expo start --web --lan
```

**OU use o script:**

```bash
/home/user/Test_001/COMANDO_FRONTEND.sh
```

### O que acontece:

1. O Expo iniciará o Metro Bundler
2. Compilará o código React Native
3. Mostrará no terminal algo como:

```
Metro waiting on exp://172.22.229.33:8081
Web is waiting on http://172.22.229.33:19006
```

4. **Acesse a URL que aparecer!** (geralmente porta 19006)

## 🌐 URLs de Acesso

Após iniciar, você verá URLs como:

- **Web**: http://172.22.229.33:19006
- **Expo DevTools**: http://172.22.229.33:19000
- **Metro Bundler**: exp://172.22.229.33:8081

## 📱 Para Mobile (Android/iOS)

1. Instale o app **Expo Go** no celular
2. Execute: `npx expo start --lan`
3. Escaneie o QR code que aparecer
4. A aplicação abrirá no Expo Go

## 🔑 Login no Frontend

Use as mesmas credenciais do backend:

**Agente de Teste:**
- Email: agente@example.com
- Password: agente123
- Código da Corporação: 10000

## 🐛 Troubleshooting

### Erro: "web support but don't have the required dependencies"

```bash
cd /home/user/Test_001/frontend
npm install @expo/metro-runtime@~3.1.3 @expo/webpack-config react-dom --legacy-peer-deps
```

### Porta em uso

```bash
# Verificar
lsof -ti:19006
# Matar processo
lsof -ti:19006 | xargs kill -9
```

### Limpar cache

```bash
npx expo start -c --web --lan
```

### Ver logs

```bash
tail -f /tmp/expo_start.log
```

## ✅ Status Atual

- ✅ Backend rodando: http://172.22.229.33:8000
- ✅ Frontend configurado
- ⏳ Frontend precisa ser iniciado manualmente

## 🎯 Próximo Passo

**Execute agora:**

```bash
cd /home/user/Test_001/frontend
npx expo start --web --lan
```

**Depois acesse a URL que aparecer no terminal!**



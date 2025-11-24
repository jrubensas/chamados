# Frontend React Native - Ticket System

## 🚀 Iniciar Frontend

### Para Web (Navegador)

```bash
cd /home/user/Test_001/frontend
npm install --legacy-peer-deps
npx expo start --web --host 172.22.229.33
```

Acesse: **http://172.22.229.33:19006**

### Para Mobile (Android/iOS)

```bash
cd /home/user/Test_001/frontend
npx expo start --host 172.22.229.33
```

Depois escaneie o QR code com o app Expo Go.

## 📱 URLs de Acesso

- **Web**: http://172.22.229.33:19006
- **Expo DevTools**: http://172.22.229.33:19000
- **Metro Bundler**: http://172.22.229.33:8081

## 🔧 Configuração

O frontend está configurado para se conectar ao backend em:
- **API URL**: http://172.22.229.33:8000/api/v1

## 🐛 Troubleshooting

### Erro de dependências
```bash
npm install --legacy-peer-deps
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
npx expo start -c
```

## 📝 Notas

- O frontend usa Expo para desenvolvimento
- Suporta Web, Android e iOS
- Conectado ao backend em 172.22.229.33:8000

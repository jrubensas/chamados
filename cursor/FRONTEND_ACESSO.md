# 🌐 Acesso ao Frontend React Native

## ✅ Frontend Configurado

O frontend React Native está configurado para funcionar em:
- **Web** (Navegador)
- **Android** (via Expo Go)
- **iOS** (via Expo Go)

## 🚀 Como Acessar

### Opção 1: Web (Navegador) - Mais Fácil

**URL**: http://172.22.229.33:19006

1. Abra seu navegador
2. Acesse: http://172.22.229.33:19006
3. A aplicação carregará automaticamente

### Opção 2: Via Expo DevTools

**URL**: http://172.22.229.33:19000

- Interface de desenvolvimento
- Escaneie QR code para mobile
- Opções de debug

### Opção 3: Mobile (Android/iOS)

1. Instale o app **Expo Go** no seu celular
2. Acesse: http://172.22.229.33:19000
3. Escaneie o QR code com o Expo Go
4. A aplicação abrirá no seu celular

## 🔧 Iniciar Frontend

### Método 1: Script Automatizado
```bash
/home/user/Test_001/start_frontend_web.sh
```

### Método 2: Manual
```bash
cd /home/user/Test_001/frontend
npm install  # se ainda não instalou
npx expo start --web --host 172.22.229.33
```

### Método 3: Para Mobile
```bash
cd /home/user/Test_001/frontend
npx expo start --host 172.22.229.33
```

## 📱 Funcionalidades do Frontend

### Telas Disponíveis
- ✅ **Login** - Autenticação com código de corporação
- ✅ **Registro** - Criar nova corporação
- ✅ **Tickets** - Lista e detalhes de tickets
- ✅ **Criar Ticket** - Formulário de criação
- ✅ **Base de Conhecimento** - Artigos e busca
- ✅ **Perfil** - Gerenciamento de usuário

### Recursos
- ✅ Internacionalização (PT, EN, FR)
- ✅ Navegação completa
- ✅ Integração com API backend
- ✅ Design responsivo
- ✅ Feedback visual (Toast)

## 🔑 Login no Frontend

Use as mesmas credenciais do backend:

**Agente de Teste:**
- Email: agente@example.com
- Password: agente123
- Código da Corporação: 10000

**Admin:**
- Email: admin@ticketsystem.com
- Password: admin123
- Código da Corporação: 10000

## 🐛 Troubleshooting

### Frontend não carrega?
```bash
# Verificar se está rodando
ps aux | grep expo

# Ver logs
tail -f /tmp/expo_web.log

# Reiniciar
pkill -f expo
/home/user/Test_001/start_frontend_web.sh
```

### Erro de conexão com API?
- Verifique se o backend está rodando: http://172.22.229.33:8000/api/docs/
- Verifique o arquivo `src/services/api.ts` - deve apontar para 172.22.229.33:8000

### Porta já em uso?
```bash
# Verificar portas
netstat -tlnp | grep 19006
ss -tlnp | grep 19006

# Matar processo na porta
lsof -ti:19006 | xargs kill -9
```

## 📊 Status

- ✅ Frontend configurado
- ✅ Conectado ao backend em 172.22.229.33:8000
- ✅ Pronto para Web, Android e iOS

## 🎯 Acesse Agora

**Web**: http://172.22.229.33:19006

**Expo DevTools**: http://172.22.229.33:19000



# Arquitetura do Sistema

## Visão Geral

Sistema de gerenciamento de chamados e base de conhecimento desenvolvido com arquitetura moderna e escalável.

## Stack Tecnológica

### Backend
- **Framework**: Django 5.0 + Django REST Framework
- **Banco de Dados**: PostgreSQL 14+
- **Armazenamento**: MinIO (S3-compatible)
- **Cache/Fila**: Redis
- **Tarefas Assíncronas**: Celery
- **Autenticação**: JWT (djangorestframework-simplejwt)
- **2FA**: django-otp

### Frontend
- **Framework**: React Native (Expo)
- **Navegação**: React Navigation
- **UI**: React Native Paper
- **HTTP Client**: Axios
- **Internacionalização**: i18next
- **Estado**: Context API

## Arquitetura do Backend

### Estrutura Modular

```
backend/
├── apps/
│   ├── accounts/          # Autenticação e usuários
│   ├── corporations/     # Gerenciamento multi-tenant
│   ├── tickets/           # Sistema de chamados
│   ├── knowledge/         # Base de conhecimento
│   ├── audit/             # Auditoria e logs
│   └── common/            # Utilitários compartilhados
├── config/               # Configurações Django
└── requirements.txt
```

### Multi-Tenancy

O sistema implementa multi-tenancy através de:
- Código de corporação incremental (a partir de 10000)
- Middleware que extrai código da corporação do header `X-Corporation-Code`
- Isolamento de dados por corporação em todas as queries
- Configurações específicas por corporação

### Autenticação e Autorização

- **JWT Tokens**: Access token (1h) e Refresh token (7 dias)
- **2FA Opcional**: TOTP via QR Code
- **Permissões**: Baseadas em roles (admin, agent, viewer)
- **Recuperação de Senha**: Via email com token temporário

### Sistema de Chamados

#### Criação de Chamados

1. **Link Público**: Formulário pré-configurado por produto
2. **Agente**: Criação manual por agentes
3. **Email**: Importação automática via IMAP
4. **Chatbot**: Integração com chatbot por corporação

#### Funcionalidades

- Sistema de filas e tags
- Atribuição e transferência entre agentes
- Anexos (imagens, vídeos, áudios, arquivos)
- Histórico completo de mudanças
- SLA tracking
- Geração automática de conhecimento ao fechar

### Base de Conhecimento

- Vinculação automática com chamados fechados
- Categorias e tags
- Sistema de aprovação (opcional)
- Contadores de visualização e utilidade
- Busca e filtros

### Auditoria

- Log completo de todas as ações
- Rastreamento de IP, User Agent, etc.
- Histórico de mudanças em objetos
- Filtros por data, usuário, ação, etc.

## Arquitetura do Frontend

### Estrutura

```
frontend/
├── src/
│   ├── screens/          # Telas da aplicação
│   ├── components/       # Componentes reutilizáveis
│   ├── services/         # APIs e serviços
│   ├── contexts/         # Context API
│   ├── navigation/       # Navegação
│   ├── hooks/            # Custom hooks
│   └── i18n/            # Internacionalização
└── App.tsx
```

### Navegação

- **Stack Navigator**: Para fluxos lineares (Auth, Tickets)
- **Tab Navigator**: Para navegação principal (Tickets, Knowledge, Profile)

### Estado Global

- **AuthContext**: Gerenciamento de autenticação
- **ThemeContext**: Gerenciamento de tema

### Internacionalização

Suporte a 3 idiomas:
- Português (pt-BR)
- Inglês (en-US)
- Francês (fr-FR)

Detecção automática do idioma do dispositivo.

## Segurança

### Backend

- Validação de dados robusta
- Rate limiting
- CORS configurado
- Proteção CSRF
- CAPTCHA em formulários públicos
- Logs de segurança
- Soft delete para auditoria

### Frontend

- Tokens armazenados de forma segura (AsyncStorage)
- Refresh token automático
- Validação de formulários
- Tratamento de erros

## Escalabilidade

### Backend

- Arquitetura modular facilita escalabilidade horizontal
- Celery para tarefas assíncronas
- Redis para cache e filas
- MinIO para armazenamento distribuído
- Database indexing otimizado

### Frontend

- Componentes reutilizáveis
- Lazy loading de telas
- Cache de requisições
- Otimização de imagens

## Monitoramento e Logs

- Logs estruturados (Django logging)
- Auditoria completa de ações
- Sentry para error tracking (configurável)
- Health checks para serviços

## Deploy

### Docker Compose

Inclui serviços:
- PostgreSQL
- Redis
- MinIO

### Variáveis de Ambiente

Todas as configurações sensíveis via `.env`

### Migrations

Django migrations para versionamento do banco de dados

## Próximos Passos

1. Testes automatizados (pytest)
2. CI/CD pipeline
3. Documentação de API (Swagger/OpenAPI)
4. Métricas e monitoring (Prometheus/Grafana)
5. Backup automatizado
6. Load balancing
7. CDN para assets estáticos



# Sistema de Gerenciamento de Chamados e Base de Conhecimento

Sistema completo e robusto para gerenciamento de chamados (tickets) e base de conhecimento, desenvolvido com as melhores práticas de mercado.

## 🏗️ Arquitetura

- **Backend**: Django REST Framework
- **Frontend**: React Native (Web, Android, iOS)
- **Banco de Dados**: PostgreSQL
- **Armazenamento**: MinIO
- **Idiomas**: Português, Inglês, Francês

## 📋 Funcionalidades Principais

### Multi-Corporação
- Sistema multi-tenant com código incremental (a partir de 10000)
- Isolamento completo de dados por corporação
- Gerenciamento independente de usuários por corporação

### Autenticação e Segurança
- Autenticação JWT
- 2FA (Two-Factor Authentication)
- Recuperação de senha via email
- Proteção contra robôs (CAPTCHA)
- Auditoria completa de ações

### Gerenciamento de Chamados
- Criação via 4 métodos:
  1. Link público com formulário pré-configurado
  2. Criação por agente
  3. Importação via email
  4. Chatbot por corporação
- Suporte a texto, imagens, vídeos e áudios
- Sistema de filas e tags
- Transferência entre agentes
- Geração automática de conhecimento

### Base de Conhecimento
- Vinculação automática de chamados
- Sumário gerado automaticamente
- Busca e categorização

## 🚀 Início Rápido

### Pré-requisitos
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+
- MinIO Server

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## 📁 Estrutura do Projeto

```
Test_001/
├── backend/              # Django REST Framework
│   ├── apps/
│   │   ├── accounts/     # Autenticação e usuários
│   │   ├── corporations/ # Gerenciamento de corporações
│   │   ├── tickets/      # Sistema de chamados
│   │   ├── knowledge/    # Base de conhecimento
│   │   ├── audit/        # Sistema de auditoria
│   │   └── common/       # Utilitários compartilhados
│   ├── config/           # Configurações Django
│   └── requirements.txt
├── frontend/             # React Native
│   ├── src/
│   │   ├── screens/      # Telas da aplicação
│   │   ├── components/   # Componentes reutilizáveis
│   │   ├── services/     # APIs e serviços
│   │   ├── navigation/   # Navegação
│   │   └── i18n/         # Internacionalização
│   └── package.json
└── README.md
```

## 🔐 Segurança

- Autenticação JWT com refresh tokens
- 2FA opcional por usuário
- Rate limiting
- CORS configurado
- Validação de dados robusta
- Logs de auditoria completos

## 🌍 Internacionalização

O sistema suporta três idiomas:
- Português (pt-BR)
- Inglês (en-US)
- Francês (fr-FR)

## 📝 Licença

Proprietário - Todos os direitos reservados

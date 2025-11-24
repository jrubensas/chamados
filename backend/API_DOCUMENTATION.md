# 📚 Documentação da API

## 🌐 Acessar a Documentação Online

A documentação da API está disponível em três formatos:

### 1. Swagger UI (Interface Interativa)
**URL**: `http://172.22.229.33:8000/api/docs/`

- Interface visual e interativa
- Permite testar todos os endpoints diretamente no navegador
- Suporta autenticação JWT
- Melhor para desenvolvimento e testes

### 2. ReDoc (Documentação Estática)
**URL**: `http://172.22.229.33:8000/api/redoc/`

- Documentação em formato de página estática
- Melhor para leitura e referência
- Interface mais limpa e organizada

### 3. Schema OpenAPI (JSON/YAML)
**URLs**:
- JSON: `http://172.22.229.33:8000/api/swagger.json`
- YAML: `http://172.22.229.33:8000/api/swagger.yaml`

- Schema OpenAPI completo
- Pode ser importado em ferramentas como Postman, Insomnia, etc.
- Útil para integração com outras ferramentas

## 🔑 Autenticação

A API utiliza autenticação JWT (JSON Web Token). Para usar a documentação interativa:

1. **Faça login** através do endpoint `/api/v1/auth/login/`
2. **Copie o token de acesso** (access token) da resposta
3. **Clique no botão "Authorize"** no topo da página Swagger
4. **Cole o token** no formato: `Bearer <seu-token>`
5. **Clique em "Authorize"** e depois "Close"

Agora você pode testar todos os endpoints autenticados diretamente na interface.

## 📋 Estrutura da API

### Endpoints Principais

#### Autenticação (`/api/v1/auth/`)
- `POST /register/` - Registrar nova corporação e usuário admin
- `POST /login/` - Login de usuário
- `POST /logout/` - Logout
- `POST /token/refresh/` - Renovar token de acesso
- `GET /profile/` - Obter perfil do usuário
- `PUT /profile/update/` - Atualizar perfil
- `POST /password-reset/` - Solicitar recuperação de senha
- `POST /password-reset/confirm/` - Confirmar recuperação de senha
- `POST /2fa/enable/` - Habilitar autenticação de dois fatores
- `POST /2fa/verify/` - Verificar e ativar 2FA
- `POST /2fa/disable/` - Desabilitar 2FA

#### Corporações (`/api/v1/corporations/`)
- `GET /` - Listar corporações
- `POST /` - Criar corporação (apenas superusuários)
- `GET /{id}/` - Obter detalhes da corporação
- `PUT /{id}/` - Atualizar corporação
- `DELETE /{id}/` - Deletar corporação
- `GET /{id}/settings/` - Obter configurações da corporação
- `PUT /{id}/settings/` - Atualizar configurações
- `GET /users/` - Listar usuários da corporação
- `POST /users/` - Criar usuário na corporação
- `GET /users/{user_id}/` - Obter detalhes do usuário
- `PATCH /users/{user_id}/` - Atualizar usuário
- `DELETE /users/{user_id}/` - Remover usuário da corporação

#### Tickets (`/api/v1/tickets/`)
- `GET /` - Listar tickets
- `POST /` - Criar ticket
- `GET /{id}/` - Obter detalhes do ticket
- `PUT /{id}/` - Atualizar ticket
- `DELETE /{id}/` - Deletar ticket
- `POST /{id}/assign/` - Atribuir ticket a agente
- `POST /{id}/assign_tag/` - Atribuir tag ao ticket
- `POST /{id}/transfer/` - Transferir ticket
- `POST /{id}/close/` - Fechar ticket
- `GET /{id}/comments/` - Listar comentários do ticket
- `POST /{id}/comments/` - Adicionar comentário
- `GET /tags/` - Listar tags
- `POST /tags/` - Criar tag
- `GET /queues/` - Listar filas
- `POST /queues/` - Criar fila

#### Base de Conhecimento (`/api/v1/knowledge/`)
- `GET /articles/` - Listar artigos
- `POST /articles/` - Criar artigo
- `GET /articles/{id}/` - Obter detalhes do artigo
- `PUT /articles/{id}/` - Atualizar artigo
- `DELETE /articles/{id}/` - Deletar artigo
- `POST /articles/{id}/approve/` - Aprovar artigo
- `POST /articles/{id}/publish/` - Publicar artigo
- `POST /articles/{id}/mark_helpful/` - Marcar como útil
- `GET /categories/` - Listar categorias
- `POST /categories/` - Criar categoria
- `GET /tags/` - Listar tags
- `POST /tags/` - Criar tag

#### Auditoria (`/api/v1/audit/`)
- `GET /logs/` - Listar logs de auditoria (somente leitura)
- `GET /logs/{id}/` - Obter detalhes do log

#### Endpoints Públicos (`/api/v1/public/`)
- `POST /tickets/create/` - Criar ticket público (sem autenticação)
- `GET /auth/{corporation_code}/` - Obter informações da corporação
- `POST /auth/{corporation_code}/` - Login público com código da corporação

## 🔧 Headers Obrigatórios

### Para Endpoints Autenticados
```
Authorization: Bearer <seu-token-jwt>
Content-Type: application/json
```

### Para Endpoints que Requerem Corporação
```
Authorization: Bearer <seu-token-jwt>
X-Corporation-Code: <código-da-corporação>
Content-Type: application/json
```

## 📄 Paginação

Todos os endpoints de listagem utilizam paginação com **20 itens por página**.

Exemplo de resposta paginada:
```json
{
  "count": 100,
  "next": "http://api.example.com/api/v1/tickets/?page=2",
  "previous": null,
  "results": [...]
}
```

Parâmetros de paginação:
- `page`: Número da página (padrão: 1)

## 🔍 Filtros e Busca

A maioria dos endpoints suporta:

### Filtros
Use parâmetros de query para filtrar:
```
GET /api/v1/tickets/?status=open&priority=high
```

### Busca
Use o parâmetro `search` para busca textual:
```
GET /api/v1/tickets/?search=problema
```

### Ordenação
Use o parâmetro `ordering` para ordenar:
```
GET /api/v1/tickets/?ordering=-opened_at
```

## 📊 Códigos de Status HTTP

- `200 OK` - Requisição bem-sucedida
- `201 Created` - Recurso criado com sucesso
- `400 Bad Request` - Dados inválidos
- `401 Unauthorized` - Não autenticado
- `403 Forbidden` - Sem permissão
- `404 Not Found` - Recurso não encontrado
- `500 Internal Server Error` - Erro do servidor

## 🧪 Testando a API

### Via Swagger UI (Recomendado)

1. Acesse `http://172.22.229.33:8000/api/docs/`
2. Clique em qualquer endpoint
3. Clique em "Try it out"
4. Preencha os parâmetros necessários
5. Clique em "Execute"
6. Veja a resposta na tela

### Via cURL

```bash
# Login
curl -X POST http://172.22.229.33:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "senha123",
    "corporation_code": 10001
  }'

# Listar tickets (com autenticação)
curl -X GET http://172.22.229.33:8000/api/v1/tickets/ \
  -H "Authorization: Bearer <seu-token>" \
  -H "X-Corporation-Code: 10001" \
  -H "Content-Type: application/json"
```

### Via Postman

1. Importe o schema OpenAPI:
   - Vá em `Import` → `Link`
   - Cole: `http://172.22.229.33:8000/api/swagger.json`
2. Configure autenticação:
   - Vá em `Authorization` → `Type: Bearer Token`
   - Cole seu token JWT
3. Configure variáveis:
   - `base_url`: `http://172.22.229.33:8000`
   - `token`: Seu token JWT
   - `corporation_code`: Código da sua corporação

## 📝 Notas Importantes

1. **Tokens JWT**: O token de acesso expira em 1 hora. Use o refresh token para obter um novo token.

2. **Corporação**: A maioria dos endpoints requer o header `X-Corporation-Code`. Obtenha o código da corporação após o login.

3. **Permissões**: 
   - Superusuários têm acesso total
   - Admins de corporação podem gerenciar sua corporação
   - Agentes têm acesso limitado aos tickets atribuídos a eles

4. **Soft Delete**: A maioria dos recursos usa soft delete (marcação como deletado, não remoção física).

5. **Auditoria**: Todas as ações importantes são registradas nos logs de auditoria.

## 🐛 Problemas Comuns

### Erro 401 (Unauthorized)
- Verifique se o token JWT está correto
- Verifique se o token não expirou
- Use o refresh token para obter um novo token

### Erro 403 (Forbidden)
- Verifique se você tem permissão para acessar o recurso
- Verifique se você é admin da corporação (quando necessário)

### Erro 404 (Not Found)
- Verifique se o header `X-Corporation-Code` está presente
- Verifique se o ID do recurso está correto
- Verifique se o recurso pertence à sua corporação

## 📞 Suporte

Para mais informações ou suporte:
- Email: contact@ticketsystem.com
- Documentação: `http://172.22.229.33:8000/api/docs/`



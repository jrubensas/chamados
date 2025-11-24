# 🔗 Link Público para Criação de Tickets (Frontend)

## 📋 Formato do Link

O link público para que clientes criem tickets **sem precisar fazer login** através do frontend é:

```
http://172.22.229.33:8081/tickets/create/<PUBLIC_LINK>/
```

Onde `<PUBLIC_LINK>` é o identificador único do produto (gerado automaticamente quando o produto é criado).

## 🔍 Como Obter o Link de um Produto

### 1. Através do Terminal (Script Python)

Execute o seguinte comando para listar todos os produtos e seus links públicos:

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py shell -c "
from apps.tickets.models import Product

print('=' * 60)
print('LINKS PÚBLICOS PARA CRIAÇÃO DE TICKETS (FRONTEND)')
print('=' * 60)
print()

for product in Product.objects.filter(is_active=True):
    if product.public_link:
        print(f'Corporação: {product.corporation.name} (Código: {product.corporation.code})')
        print(f'Produto: {product.name}')
        print(f'Link Frontend: http://172.22.229.33:8081/tickets/create/{product.public_link}/')
        print(f'Link API: http://172.22.229.33:8000/api/v1/public/tickets/create/{product.public_link}/')
        print('-' * 60)
"
```

## 🎯 Como Funciona

1. **Cliente acessa o link** do produto específico (ex: `http://172.22.229.33:8081/tickets/create/demo-product/`)
2. **Sistema carrega automaticamente**:
   - Informações do produto
   - Template do produto (se existir)
   - Descrição do produto (visível em botão)
3. **Cliente preenche o formulário**:
   - Nome do cliente *
   - Email do cliente *
   - Telefone (opcional)
   - Título do chamado *
   - Descrição do problema (com editor rico de texto, suporta imagens, vídeos, áudio) *
4. **Cliente confirma** a criação do ticket
5. **Ticket é criado automaticamente** sem necessidade de login
6. **Cliente recebe email** de confirmação

## 📝 Exemplo Completo

Se um produto tem `public_link = "demo-product"`:

**Link Frontend:**
```
http://172.22.229.33:8081/tickets/create/demo-product/
```

**Link API (alternativo, para integrações):**
```
http://172.22.229.33:8000/api/v1/public/tickets/create/demo-product/
```

## 🎨 Funcionalidades da Tela Pública

### Campos Disponíveis:
- ✅ **Nome do Cliente** (obrigatório)
- ✅ **Email do Cliente** (obrigatório)
- ✅ **Telefone** (opcional)
- ✅ **Título do Chamado** (obrigatório)
- ✅ **Descrição** (obrigatório, editor rico de texto)
  - Formatação de texto (negrito, itálico, etc.)
  - Cores e tamanhos de fonte
  - Inserção de imagens, vídeos e áudio
  - Links

### Campos NÃO Disponíveis (apenas para agentes):
- ❌ **Prioridade** - Definida automaticamente como 'medium'
- ❌ **Fila** - Atribuída automaticamente pela corporação
- ❌ **Tags** - Atribuídas automaticamente se necessário

### Recursos Extras:
- 📋 Botão para visualizar descrição do produto
- ✅ Validação de campos obrigatórios
- ✅ Confirmação antes de criar ticket
- ✅ Mensagens de sucesso/erro
- ✅ Suporte a temas (claro/escuro)

## 🔒 Segurança

- Cada produto tem um `public_link` único
- O link pode ser desativado ao desativar o produto
- CAPTCHA pode ser habilitado por corporação (se configurado)
- Todos os tickets criados são auditados
- Email de confirmação enviado automaticamente

## ⚙️ Endpoints Backend

### 1. Buscar Informações do Produto

**GET** `/api/v1/public/tickets/product/<public_link>/`

- **Autenticação:** Não requerida
- **Resposta:** Informações do produto (nome, descrição, template, etc.)

### 2. Criar Ticket

**POST** `/api/v1/public/tickets/create/<public_link>/`

- **Autenticação:** Não requerida
- **Body:**
  ```json
  {
    "customer_name": "Nome do Cliente",
    "customer_email": "cliente@email.com",
    "customer_phone": "(11) 99999-9999",
    "description": "Descrição do problema",
    "recaptcha_token": "token_do_captcha" // Opcional, se CAPTCHA estiver habilitado
  }
  ```

## 📌 Nota Importante

O link público **contém o `public_link` do produto na URL**, e a corporação é identificada automaticamente através do produto associado. Isso torna o link mais seguro, pois o código da corporação não fica exposto diretamente na URL.

## 🚀 Comparação com Login Público

| Recurso | Login Público | Criação de Tickets Pública |
|---------|---------------|---------------------------|
| URL | `/login/{corporation_code}` | `/tickets/create/{public_link}` |
| Requer Login | Sim | Não |
| Permite Selecionar Prioridade | Sim (após login) | Não |
| Permite Selecionar Fila | Sim (após login) | Não |
| Permite Selecionar Tags | Sim (após login) | Não |
| Público | Sim (para login) | Sim (para criação) |


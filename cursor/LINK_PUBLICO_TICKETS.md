# 🔗 Link Público para Criação de Tickets

## 📋 Formato do Link

O link público para que clientes criem tickets **sem precisar fazer login** é:

```
http://172.22.229.33:8000/api/v1/public/tickets/create/<PUBLIC_LINK>/
```

Onde `<PUBLIC_LINK>` é o identificador único do produto (gerado automaticamente quando o produto é criado).

## 🔍 Como Obter o Link de um Produto

### 1. Através do Painel Administrativo

1. Acesse a lista de Produtos no painel administrativo
2. Cada produto tem um campo `public_link`
3. O link completo seria: `http://172.22.229.33:8000/api/v1/public/tickets/create/<public_link>/`

### 2. Através do Terminal (Script Python)

Execute o seguinte comando para listar todos os produtos e seus links públicos:

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py shell -c "
from apps.tickets.models import Product
from apps.corporations.models import Corporation

# Listar todos os produtos com seus links
for product in Product.objects.filter(is_active=True):
    corp_code = product.corporation.code
    public_link = product.public_link
    if public_link:
        print(f'Corporação: {product.corporation.name} (Código: {corp_code})')
        print(f'Produto: {product.name}')
        print(f'Link Público: http://172.22.229.33:8000/api/v1/public/tickets/create/{public_link}/')
        print('---')
    else:
        print(f'Produto {product.name} não tem public_link gerado ainda.')
        print('---')
"
```

### 3. Através da API (Requisição Autenticada)

```bash
# Primeiro, faça login e obtenha o token
curl -X POST http://172.22.229.33:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "senha123",
    "corporation_code": 10000
  }'

# Use o token para listar produtos
curl -X GET http://172.22.229.33:8000/api/v1/tickets/products/ \
  -H "Authorization: Bearer <SEU_TOKEN>" \
  -H "X-Corporation-Code: 10000"
```

## 🎯 Como o Link Funciona

1. **Cliente acessa o link** do produto específico
2. **Sistema identifica automaticamente**:
   - A corporação (através do produto)
   - O produto associado
   - As configurações da corporação (CAPTCHA, etc.)
3. **Cliente preenche o formulário**:
   - Nome
   - Email
   - Telefone (opcional)
   - Descrição do problema (usando o template do produto se existir)
4. **Ticket é criado automaticamente** sem necessidade de login

## 📝 Exemplo Completo

Se um produto tem `public_link = "abc123def456"` e pertence à corporação com código `10000`:

**Link Público:**
```
http://172.22.229.33:8000/api/v1/public/tickets/create/abc123def456/
```

**Observação:** O código da corporação está implícito através do produto, não precisa estar na URL!

## ⚙️ Endpoint Backend

**POST** `/api/v1/public/tickets/create/<public_link>/`

- **Autenticação:** Não requerida (endpoint público)
- **Corporation Code:** Implícito através do produto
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

## 🔒 Segurança

- Cada produto tem um `public_link` único
- O link pode ser desativado ao desativar o produto
- CAPTCHA pode ser habilitado por corporação
- Todos os tickets criados são auditados

## 📌 Nota Importante

O link público **não contém o código da corporação diretamente na URL**, mas a corporação é identificada automaticamente através do produto associado ao `public_link`. Isso torna o link mais seguro, pois o código da corporação não fica exposto.



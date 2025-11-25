# Guia de Testes

## Executar Testes

### Backend

```bash
cd /home/user/Test_001/backend

# Ativar ambiente virtual
source venv/bin/activate

# Instalar dependências (se necessário)
pip install -r requirements.txt

# Executar todos os testes
python3 -m pytest apps/ -v

# Executar testes de um app específico
python3 -m pytest apps/accounts/tests.py -v

# Executar um teste específico
python3 -m pytest apps/accounts/tests.py::TestUserRegistration::test_register_new_corporation -v

# Executar com cobertura
python3 -m pytest apps/ -v --cov=apps --cov-report=term-missing

# Executar testes em modo rápido (sem migrations)
python3 -m pytest apps/ -v --nomigrations
```

### Usando o Script

```bash
cd /home/user/Test_001/backend
./run_tests.sh
```

## Estrutura de Testes

### Testes Criados

1. **accounts/tests.py**
   - TestUserRegistration: Testes de registro de usuário e corporação
   - TestUserLogin: Testes de autenticação
   - TestUserProfile: Testes de perfil de usuário

2. **tickets/tests.py**
   - TestTicketCreation: Testes de criação de tickets
   - TestTicketOperations: Testes de operações em tickets
   - TestTicketTags: Testes de tags de tickets

3. **corporations/tests.py**
   - TestCorporation: Testes de operações de corporação

## Cobertura de Testes

Os testes cobrem:
- ✅ Registro e autenticação de usuários
- ✅ Criação de corporações
- ✅ Criação de tickets (agente e público)
- ✅ Operações CRUD básicas
- ✅ Validações de dados
- ✅ Código incremental de corporação

## Adicionar Novos Testes

### Exemplo de Teste

```python
import pytest
from rest_framework.test import APIClient
from rest_framework import status

@pytest.mark.django_db
class TestMyFeature:
    """Test my feature"""
    
    def test_my_feature(self, api_client):
        """Test my feature"""
        response = api_client.get('/api/v1/my-endpoint/')
        assert response.status_code == status.HTTP_200_OK
```

## Fixtures Disponíveis

- `api_client`: Cliente API para testes
- `corporation`: Corporação de teste
- `user`: Usuário de teste com corporação
- `superuser`: Superusuário de teste
- `product`: Produto de teste

## Troubleshooting

### Erro: Database access not allowed

Certifique-se de usar `@pytest.mark.django_db` nos testes que acessam o banco.

### Erro: Module not found

Instale as dependências:
```bash
pip install -r requirements.txt
```

### Erro: Migration issues

Use `--nomigrations` para testes rápidos:
```bash
python3 -m pytest apps/ -v --nomigrations
```



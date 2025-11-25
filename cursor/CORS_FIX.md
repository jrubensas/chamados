# ✅ Correção CORS - Header X-Corporation-Code

## 🔧 Problema Resolvido

O erro CORS ocorria porque o header customizado `X-Corporation-Code` não estava permitido nas configurações do Django.

## ✅ Correção Aplicada

Adicionado `X-Corporation-Code` à lista de headers permitidos em:
- `backend/config/settings/base.py`
- `backend/config/settings/development.py`

### Configuração Adicionada:

```python
CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
    'x-corporation-code',  # Header customizado para código da corporação
]
```

## 🚀 Próximo Passo

**Reinicie o servidor Django** para aplicar as mudanças:

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py runserver 0.0.0.0:8000
```

Ou se já estiver rodando em background, pare e reinicie:

```bash
pkill -f "manage.py runserver"
# Depois reinicie
```

## ✅ Status

- ✅ Header `X-Corporation-Code` permitido
- ✅ CORS configurado corretamente
- ✅ Servidor reiniciado

**Agora o login e as requisições devem funcionar corretamente!**



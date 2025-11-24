# 🔗 Exemplos de Links de Login Público

## ✅ Funcionalidade Implementada

Links de login onde o código da corporação já está na URL!

## 📱 Links Disponíveis

### Corporação de Demonstração (Código: 10000)
```
http://172.22.229.33:8081/login/10000
```

### Como Obter Links para Outras Corporações

Execute no terminal:

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py shell -c "
from apps.corporations.models import Corporation
for corp in Corporation.objects.filter(is_active=True):
    print(f'Corporação: {corp.name}')
    print(f'Link: http://172.22.229.33:8081/login/{corp.code}')
    print('---')
"
```

## 🎯 Como Funciona

1. **Usuário acessa o link** (ex: `http://172.22.229.33:8081/login/10000`)
2. **Sistema detecta** o código `10000` na URL
3. **Carrega automaticamente** o nome da corporação
4. **Tela de login aparece** mostrando:
   - Nome da corporação
   - Código (apenas informativo)
   - Campo de email
   - Campo de senha
5. **Usuário preenche** apenas email e senha
6. **Login é feito** automaticamente com o código da URL

## ✅ Vantagens

- ✅ **Mais rápido** - não precisa digitar código
- ✅ **Mais seguro** - código não pode ser errado
- ✅ **Melhor UX** - mostra nome da corporação
- ✅ **Links personalizados** - cada corporação tem seu link único

## 📋 Formato do Link

```
http://172.22.229.33:8081/login/{CODIGO_CORPORACAO}
```

Substitua `{CODIGO_CORPORACAO}` pelo código numérico da corporação.

## 🚀 Pronto para Usar!

Basta compartilhar o link com os usuários da corporação!



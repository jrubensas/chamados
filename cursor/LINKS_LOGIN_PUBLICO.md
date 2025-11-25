# 🔗 Links de Login Público

## ✅ Funcionalidade Implementada

Agora você pode criar links de login onde o código da corporação já está na URL, eliminando a necessidade do usuário preencher o código.

## 🔗 Formato dos Links

### Para Web (React Native Web)

```
http://172.22.229.33:8081/login/10000
```

Onde `10000` é o código da corporação.

### Exemplo Completo

Se sua corporação tem código `10000`, o link seria:

```
http://172.22.229.33:8081/login/10000
```

## 📋 Como Funciona

1. **Usuário acessa o link** com o código da corporação
2. **Sistema carrega automaticamente** as informações da corporação
3. **Tela de login aparece** mostrando o nome da corporação
4. **Usuário só precisa** preencher email e senha
5. **Código da corporação** é enviado automaticamente

## 🎯 Vantagens

- ✅ **Mais rápido** - usuário não precisa saber o código
- ✅ **Mais seguro** - código não pode ser digitado errado
- ✅ **Melhor UX** - mostra o nome da corporação
- ✅ **Links personalizados** - cada corporação tem seu link único

## 📱 Como Usar

### 1. Obter o Código da Corporação

```bash
cd /home/user/Test_001/backend
source venv/bin/activate
export USE_SQLITE=true
python3 manage.py shell -c "
from apps.corporations.models import Corporation
for corp in Corporation.objects.filter(is_active=True):
    print(f'Corporação: {corp.name}')
    print(f'Código: {corp.code}')
    print(f'Link: http://172.22.229.33:8081/login/{corp.code}')
    print('---')
"
```

### 2. Criar o Link

Para a corporação com código `10000`:
```
http://172.22.229.33:8081/login/10000
```

### 3. Compartilhar o Link

Envie este link para os usuários da corporação. Eles só precisarão:
- Acessar o link
- Preencher email e senha
- Fazer login

## 🔧 Backend

### Endpoint Público

**GET** `/api/v1/public/auth/login/{corporation_code}/`
- Retorna informações da corporação

**POST** `/api/v1/public/auth/login/{corporation_code}/`
- Faz login (código vem da URL)

## 📱 Frontend

### Tela de Login Público

- **Rota**: `PublicLogin`
- **Parâmetro**: `corporationCode`
- **Navegação**: `navigation.navigate('PublicLogin', { corporationCode: '10000' })`

### Deep Linking

O app suporta deep linking, então você pode usar:
- Links diretos: `http://172.22.229.33:8081/login/10000`
- Navegação programática: `navigation.navigate('PublicLogin', { corporationCode: '10000' })`

## 🎨 Interface

A tela de login público mostra:
- ✅ Nome da corporação (carregado automaticamente)
- ✅ Código da corporação (apenas informativo)
- ✅ Campo de email
- ✅ Campo de senha
- ✅ Botão de login
- ✅ Link para recuperar senha
- ✅ Opção de login com outro código

## 📝 Exemplos de Links

### Corporação de Demonstração (Código: 10000)
```
http://172.22.229.33:8081/login/10000
```

### Para Outras Corporações
Substitua `10000` pelo código da corporação desejada.

## ✅ Status

- ✅ Backend implementado
- ✅ Frontend implementado
- ✅ Deep linking configurado
- ✅ Navegação funcionando
- ✅ Design com tema

**Pronto para usar!** 🎉



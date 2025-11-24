#!/usr/bin/env python
"""
Script para inicializar o banco de dados
"""
import os
import sys
import django

# Setup Django
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.corporations.models import Corporation
from apps.accounts.models import UserCorporation

User = get_user_model()


def create_superuser():
    """Cria superusuário se não existir"""
    if not User.objects.filter(is_superuser=True).exists():
        print("Criando superusuário...")
        email = input("Email: ")
        username = input("Username: ")
        password = input("Password: ")
        
        User.objects.create_superuser(
            email=email,
            username=username,
            password=password
        )
        print("Superusuário criado com sucesso!")
    else:
        print("Superusuário já existe.")


def create_test_data():
    """Cria dados de teste"""
    print("\nCriando dados de teste...")
    
    # Criar corporação de teste
    corp, created = Corporation.objects.get_or_create(
        code=10000,
        defaults={
            'name': 'Corporação Teste',
            'email': 'teste@example.com',
            'is_active': True
        }
    )
    
    if created:
        print(f"Corporação {corp.code} criada.")
    else:
        print(f"Corporação {corp.code} já existe.")
    
    print("\nDados de teste criados!")


if __name__ == '__main__':
    print("=== Inicialização do Banco de Dados ===\n")
    
    # Criar superusuário
    create_superuser()
    
    # Criar dados de teste (opcional)
    create_test = input("\nCriar dados de teste? (s/n): ")
    if create_test.lower() == 's':
        create_test_data()
    
    print("\n=== Concluído ===")



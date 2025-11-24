#!/usr/bin/env python
"""
Script para criar superusuário automaticamente
"""
import os
import sys
import django

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.accounts.models import User

def create_superuser():
    """Cria superusuário se não existir"""
    if User.objects.filter(is_superuser=True).exists():
        print("✅ Superusuário já existe.")
        return
    
    # Criar superusuário padrão
    user = User.objects.create_superuser(
        email='admin@ticketsystem.com',
        username='admin',
        password='admin123',
        first_name='Admin',
        last_name='System'
    )
    print("✅ Superusuário criado com sucesso!")
    print(f"   Email: admin@ticketsystem.com")
    print(f"   Username: admin")
    print(f"   Password: admin123")
    print("\n⚠️  IMPORTANTE: Altere a senha após o primeiro login!")

if __name__ == '__main__':
    create_superuser()



#!/usr/bin/env python
"""
Script para criar dados de teste
"""
import os
import sys
import django

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.corporations.models import Corporation, CorporationSettings
from apps.accounts.models import User, UserCorporation, UserProfile
from apps.tickets.models import Ticket, TicketTag, TicketQueue, Product
from apps.knowledge.models import KnowledgeBase, KnowledgeCategory

def create_test_data():
    """Cria dados de teste"""
    print("=== Criando Dados de Teste ===\n")
    
    # Criar corporação de teste
    corp, created = Corporation.objects.get_or_create(
        code=10000,
        defaults={
            'name': 'Corporação de Demonstração',
            'email': 'demo@example.com',
            'is_active': True,
            'language': 'pt-br'
        }
    )
    if created:
        print(f"✅ Corporação criada: {corp.name} (Código: {corp.code})")
    else:
        print(f"ℹ️  Corporação já existe: {corp.name}")
    
    # Criar usuário de teste (não admin)
    user, created = User.objects.get_or_create(
        email='agente@example.com',
        defaults={
            'username': 'agente',
            'first_name': 'Agente',
            'last_name': 'Teste',
            'is_active': True
        }
    )
    if created:
        user.set_password('agente123')
        user.save()
        print(f"✅ Usuário criado: {user.email}")
    else:
        print(f"ℹ️  Usuário já existe: {user.email}")
    
    # Vincular usuário à corporação
    user_corp, created = UserCorporation.objects.get_or_create(
        user=user,
        corporation=corp,
        defaults={
            'is_admin': False,
            'is_active': True,
            'role': 'agent'
        }
    )
    if created:
        print(f"✅ Usuário vinculado à corporação")
    
    # Criar tags de teste
    tags_data = [
        {'name': 'Bug', 'slug': 'bug', 'color': '#FF0000', 'tag_type': 'type'},
        {'name': 'Feature', 'slug': 'feature', 'color': '#00FF00', 'tag_type': 'type'},
        {'name': 'Suporte', 'slug': 'suporte', 'color': '#0000FF', 'tag_type': 'category'},
    ]
    
    for tag_data in tags_data:
        tag, created = TicketTag.objects.get_or_create(
            corporation=corp,
            slug=tag_data['slug'],
            defaults=tag_data
        )
        if created:
            print(f"✅ Tag criada: {tag.name}")
    
    # Criar fila de teste
    queue, created = TicketQueue.objects.get_or_create(
        corporation=corp,
        name='Fila Principal',
        defaults={
            'description': 'Fila principal de atendimento',
            'is_active': True,
            'priority': 1
        }
    )
    if created:
        queue.agents.add(user)
        print(f"✅ Fila criada: {queue.name}")
    
    # Criar produto de teste
    product, created = Product.objects.get_or_create(
        corporation=corp,
        public_link='demo-product',
        defaults={
            'name': 'Produto Demo',
            'description': 'Produto de demonstração',
            'template': 'Por favor, descreva seu problema:\n\n1. O que aconteceu?\n2. Quando aconteceu?\n3. Qual o impacto?',
            'is_active': True
        }
    )
    if created:
        print(f"✅ Produto criado: {product.name}")
        print(f"   Link público: /api/v1/public/tickets/create/demo-product/")
    
    # Criar categoria de conhecimento
    category, created = KnowledgeCategory.objects.get_or_create(
        corporation=corp,
        slug='geral',
        defaults={
            'name': 'Geral',
            'description': 'Artigos gerais',
            'order': 1
        }
    )
    if created:
        print(f"✅ Categoria criada: {category.name}")
    
    print("\n=== Dados de Teste Criados ===")
    print(f"\n📊 Resumo:")
    print(f"   - Corporação: {corp.name} (Código: {corp.code})")
    print(f"   - Usuário Agente: agente@example.com / agente123")
    print(f"   - Tags: {TicketTag.objects.filter(corporation=corp).count()}")
    print(f"   - Filas: {TicketQueue.objects.filter(corporation=corp).count()}")
    print(f"   - Produtos: {Product.objects.filter(corporation=corp).count()}")

if __name__ == '__main__':
    create_test_data()



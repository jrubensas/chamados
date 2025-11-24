#!/bin/bash
# Script para criar todas as migrations

echo "=== Criando Migrations ==="

python3 manage.py makemigrations accounts
python3 manage.py makemigrations corporations
python3 manage.py makemigrations tickets
python3 manage.py makemigrations knowledge
python3 manage.py makemigrations audit
python3 manage.py makemigrations common

echo "=== Migrations criadas ==="
echo "Execute: python3 manage.py migrate"


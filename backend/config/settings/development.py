"""
Development settings
"""
from .base import *
import os

DEBUG = True

# Use SQLite if PostgreSQL is not available
if os.environ.get('USE_SQLITE', 'False').lower() == 'true' or not os.environ.get('DB_HOST'):
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }

# Allow all origins in development
CORS_ALLOW_ALL_ORIGINS = True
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

# Email backend for development
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Disable SSL for MinIO in development
MINIO_USE_HTTPS = False


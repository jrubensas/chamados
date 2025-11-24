"""
Test settings
"""
from .base import *

# Import REST_FRAMEWORK from base
from .base import REST_FRAMEWORK

# Use SQLite for tests (faster)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': ':memory:',
    }
}

# Disable migrations for faster tests
class DisableMigrations:
    def __contains__(self, item):
        return True
    
    def __getitem__(self, item):
        return None

MIGRATION_MODULES = DisableMigrations()

# Disable logging to file in tests
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {
            'level': 'DEBUG',
            'class': 'logging.StreamHandler',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
}

# Disable Celery in tests
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

# Fix exception handler for tests
REST_FRAMEWORK.update({
    'EXCEPTION_HANDLER': 'rest_framework.views.exception_handler',
})

# Disable MinIO in tests
MINIO_ENDPOINT = 'localhost:9000'
MINIO_ACCESS_KEY = 'test'
MINIO_SECRET_KEY = 'test'

# Audit log settings for tests
AUDITLOG_INCLUDE_ALL_MODELS = True
AUDITLOG_EXCLUDE_TRACKING_MODELS = []


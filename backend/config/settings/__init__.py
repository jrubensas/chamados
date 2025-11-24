"""
Settings module
"""
from .base import *

# Import environment-specific settings
import os

if os.environ.get('DJANGO_ENV') == 'production':
    from .production import *
elif os.environ.get('DJANGO_ENV') == 'staging':
    from .staging import *
else:
    from .development import *



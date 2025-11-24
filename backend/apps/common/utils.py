"""
Common utilities
"""
import hashlib
import secrets
from django.conf import settings
from django.core.cache import cache


def generate_unique_code(prefix='', length=8):
    """
    Generate a unique code
    """
    while True:
        code = secrets.token_urlsafe(length)
        if prefix:
            code = f"{prefix}{code}"
        # Check if code exists in cache (you can extend this to check database)
        if not cache.get(f"code_{code}"):
            cache.set(f"code_{code}", True, timeout=3600)
            return code


def hash_email(email):
    """
    Hash email for privacy
    """
    return hashlib.sha256(email.encode()).hexdigest()


def get_client_ip(request):
    """
    Get client IP address from request
    """
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip



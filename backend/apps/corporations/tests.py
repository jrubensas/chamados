"""
Tests for corporations app
"""
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.corporations.models import Corporation, CorporationSettings
from apps.accounts.models import UserCorporation

User = get_user_model()


@pytest.fixture
def api_client():
    """API client fixture"""
    return APIClient()


@pytest.fixture
def superuser():
    """Superuser fixture"""
    return User.objects.create_superuser(
        email='super@example.com',
        username='superuser',
        password='superpass123'
    )


@pytest.fixture
def corporation():
    """Corporation fixture"""
    return Corporation.objects.create(
        code=10000,
        name='Test Corporation',
        email='test@example.com',
        is_active=True
    )


@pytest.mark.django_db
class TestCorporation:
    """Test corporation operations"""
    
    def test_list_corporations(self, api_client, superuser, corporation):
        """Test listing corporations"""
        api_client.force_authenticate(user=superuser)
        
        response = api_client.get('/api/v1/corporations/')
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results'] if 'results' in response.data else response.data) > 0
    
    def test_get_corporation_detail(self, api_client, superuser, corporation):
        """Test getting corporation detail"""
        api_client.force_authenticate(user=superuser)
        
        response = api_client.get(f'/api/v1/corporations/{corporation.id}/')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == 'Test Corporation'
        assert response.data['code'] == 10000
    
    def test_corporation_code_incremental(self):
        """Test that corporation codes are incremental"""
        corp1 = Corporation.objects.create(
            name='Corp 1',
            email='corp1@example.com'
        )
        corp2 = Corporation.objects.create(
            name='Corp 2',
            email='corp2@example.com'
        )
        
        assert corp2.code == corp1.code + 1
    
    def test_corporation_settings_created(self, corporation):
        """Test that settings are created automatically"""
        assert CorporationSettings.objects.filter(corporation=corporation).exists()
        settings = CorporationSettings.objects.get(corporation=corporation)
        assert settings.auto_assign_tickets is True
        assert settings.require_captcha is True



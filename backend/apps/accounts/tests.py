"""
Tests for accounts app
"""
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.corporations.models import Corporation
from apps.accounts.models import UserCorporation, UserProfile

User = get_user_model()


@pytest.fixture
def api_client():
    """API client fixture"""
    return APIClient()


@pytest.fixture
def corporation():
    """Corporation fixture"""
    return Corporation.objects.create(
        code=10000,
        name='Test Corporation',
        email='test@example.com',
        is_active=True
    )


@pytest.fixture
def user(corporation):
    """User fixture"""
    user = User.objects.create_user(
        email='test@example.com',
        username='testuser',
        password='testpass123',
        first_name='Test',
        last_name='User'
    )
    UserCorporation.objects.create(
        user=user,
        corporation=corporation,
        is_admin=True,
        is_active=True
    )
    return user


@pytest.mark.django_db
class TestUserRegistration:
    """Test user registration"""
    
    def test_register_new_corporation(self, api_client):
        """Test registering new corporation and admin user"""
        data = {
            'email': 'admin@newcorp.com',
            'username': 'admin',
            'first_name': 'Admin',
            'last_name': 'User',
            'password': 'securepass123',
            'password_confirm': 'securepass123',
            'corporation_name': 'New Corporation',
            'corporation_email': 'info@newcorp.com',
        }
        
        response = api_client.post('/api/v1/auth/register/', data)
        
        assert response.status_code == status.HTTP_201_CREATED
        assert 'user' in response.data
        assert 'tokens' in response.data
        assert User.objects.filter(email='admin@newcorp.com').exists()
        assert Corporation.objects.filter(name='New Corporation').exists()
    
    def test_register_password_mismatch(self, api_client):
        """Test registration with password mismatch"""
        data = {
            'email': 'admin@newcorp.com',
            'username': 'admin',
            'first_name': 'Admin',
            'last_name': 'User',
            'password': 'securepass123',
            'password_confirm': 'differentpass',
            'corporation_name': 'New Corporation',
            'corporation_email': 'info@newcorp.com',
        }
        
        response = api_client.post('/api/v1/auth/register/', data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestUserLogin:
    """Test user login"""
    
    def test_login_success(self, api_client, user, corporation):
        """Test successful login"""
        data = {
            'email': 'test@example.com',
            'password': 'testpass123',
            'corporation_code': corporation.code,
        }
        
        response = api_client.post('/api/v1/auth/login/', data)
        
        assert response.status_code == status.HTTP_200_OK
        assert 'tokens' in response.data
        assert 'user' in response.data
    
    def test_login_invalid_credentials(self, api_client, corporation):
        """Test login with invalid credentials"""
        data = {
            'email': 'test@example.com',
            'password': 'wrongpassword',
            'corporation_code': corporation.code,
        }
        
        response = api_client.post('/api/v1/auth/login/', data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
    
    def test_login_wrong_corporation(self, api_client, user):
        """Test login with wrong corporation code"""
        data = {
            'email': 'test@example.com',
            'password': 'testpass123',
            'corporation_code': 99999,
        }
        
        response = api_client.post('/api/v1/auth/login/', data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestUserProfile:
    """Test user profile"""
    
    def test_get_profile(self, api_client, user, corporation):
        """Test getting user profile"""
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        response = api_client.get('/api/v1/auth/profile/')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['email'] == user.email
    
    def test_update_profile(self, api_client, user, corporation):
        """Test updating user profile"""
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        data = {
            'first_name': 'Updated',
            'last_name': 'Name',
        }
        
        response = api_client.patch('/api/v1/auth/profile/update/', data)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['first_name'] == 'Updated'
        user.refresh_from_db()
        assert user.first_name == 'Updated'



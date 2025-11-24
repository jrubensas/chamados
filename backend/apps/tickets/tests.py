"""
Tests for tickets app
"""
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.corporations.models import Corporation
from apps.accounts.models import UserCorporation
from apps.tickets.models import Ticket, TicketTag, TicketQueue, Product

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
        email='agent@example.com',
        username='agent',
        password='testpass123',
        first_name='Agent',
        last_name='User'
    )
    UserCorporation.objects.create(
        user=user,
        corporation=corporation,
        is_admin=True,
        is_active=True
    )
    return user


@pytest.fixture
def product(corporation):
    """Product fixture"""
    return Product.objects.create(
        corporation=corporation,
        name='Test Product',
        description='Test Description',
        template='Template questions',
        public_link='test-product-link',
        is_active=True
    )


@pytest.mark.django_db
class TestTicketCreation:
    """Test ticket creation"""
    
    def test_create_ticket_by_agent(self, api_client, user, corporation):
        """Test creating ticket by agent"""
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        data = {
            'title': 'Test Ticket',
            'description': 'Test Description',
            'priority': 'medium',
            'customer_name': 'Customer Name',
            'customer_email': 'customer@example.com',
            'source': 'agent',
        }
        
        response = api_client.post('/api/v1/tickets/', data)
        
        assert response.status_code == status.HTTP_201_CREATED
        assert Ticket.objects.filter(title='Test Ticket').exists()
        ticket = Ticket.objects.get(title='Test Ticket')
        assert ticket.ticket_number.startswith('1-')
        assert ticket.corporation == corporation
    
    def test_create_ticket_public_link(self, api_client, product):
        """Test creating ticket via public link"""
        data = {
            'customer_name': 'Customer Name',
            'customer_email': 'customer@example.com',
            'description': 'Test Description',
        }
        
        response = api_client.post(
            f'/api/v1/public/tickets/create/{product.public_link}/',
            data
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        assert Ticket.objects.filter(
            customer_email='customer@example.com',
            source='public_link'
        ).exists()


@pytest.mark.django_db
class TestTicketOperations:
    """Test ticket operations"""
    
    def test_list_tickets(self, api_client, user, corporation):
        """Test listing tickets"""
        # Create test ticket
        ticket = Ticket.objects.create(
            corporation=corporation,
            title='Test Ticket',
            description='Test',
            customer_name='Customer',
            customer_email='customer@example.com',
            source='agent',
            created_by=user
        )
        
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        response = api_client.get('/api/v1/tickets/')
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results'] if 'results' in response.data else response.data) > 0
    
    def test_get_ticket_detail(self, api_client, user, corporation):
        """Test getting ticket detail"""
        ticket = Ticket.objects.create(
            corporation=corporation,
            title='Test Ticket',
            description='Test',
            customer_name='Customer',
            customer_email='customer@example.com',
            source='agent',
            created_by=user
        )
        
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        response = api_client.get(f'/api/v1/tickets/{ticket.id}/')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['title'] == 'Test Ticket'
    
    def test_close_ticket(self, api_client, user, corporation):
        """Test closing ticket"""
        ticket = Ticket.objects.create(
            corporation=corporation,
            title='Test Ticket',
            description='Test',
            customer_name='Customer',
            customer_email='customer@example.com',
            source='agent',
            created_by=user,
            status='open'
        )
        
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        response = api_client.post(f'/api/v1/tickets/{ticket.id}/close/')
        
        assert response.status_code == status.HTTP_200_OK
        ticket.refresh_from_db()
        assert ticket.status == 'closed'
        assert ticket.closed_at is not None


@pytest.mark.django_db
class TestTicketTags:
    """Test ticket tags"""
    
    def test_create_tag(self, api_client, user, corporation):
        """Test creating ticket tag"""
        api_client.force_authenticate(user=user)
        api_client.defaults['HTTP_X_CORPORATION_CODE'] = str(corporation.code)
        
        data = {
            'name': 'Bug',
            'slug': 'bug',
            'color': '#FF0000',
            'tag_type': 'type',
        }
        
        response = api_client.post('/api/v1/tickets/tags/', data)
        
        assert response.status_code == status.HTTP_201_CREATED
        assert TicketTag.objects.filter(name='Bug').exists()



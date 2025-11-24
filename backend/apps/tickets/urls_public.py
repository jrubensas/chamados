"""
Public URLs for tickets app (no authentication required)
"""
from django.urls import path
from . import views

urlpatterns = [
    path('tickets/product/<str:public_link>/', views.get_product_by_public_link, name='get_product_by_public_link'),
    path('tickets/create/<str:public_link>/', views.create_ticket_public, name='create_ticket_public'),
]


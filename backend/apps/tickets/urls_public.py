"""
Public URLs for tickets app (no authentication required)
"""
from django.urls import path
from . import views

urlpatterns = [
    # IMPORTANTE: A rota com <int:corporation_code> deve vir ANTES da rota com <str:public_link>
    # para evitar que números sejam capturados como strings
    path('tickets/create/<int:corporation_code>/', views.create_ticket_public_by_code, name='create_ticket_public_by_code'),
    path('tickets/create/<str:public_link>/', views.create_ticket_public, name='create_ticket_public'),
    path('tickets/upload-file/', views.upload_file_public, name='upload_file_public'),
    path('tickets/product-categories/<int:corporation_code>/', views.get_product_categories_public, name='get_product_categories_public'),
    path('tickets/products/<int:corporation_code>/', views.get_products_public, name='get_products_public'),
]


"""
Public URLs for tickets app (no authentication required)
"""
from django.urls import path
from . import views

urlpatterns = [
    path('tickets/create/<str:public_link>/', views.create_ticket_public, name='create_ticket_public'),
    path('tickets/create/<int:corporation_code>/', views.create_ticket_public_by_code, name='create_ticket_public_by_code'),
    path('tickets/upload-file/', views.upload_file_public, name='upload_file_public'),
]


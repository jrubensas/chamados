"""
Public URLs for accounts app (no authentication required)
"""
from django.urls import path
from . import views

urlpatterns = [
    path('login/<int:corporation_code>/', views.login_public, name='login_public'),
]



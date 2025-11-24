"""
URLs for corporations app
"""
from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'', views.CorporationViewSet, basename='corporation')

urlpatterns = router.urls



"""
URLs for tickets app
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# Register specific routes first (before the catch-all route)
router.register(r'tags', views.TicketTagViewSet, basename='ticket-tag')
router.register(r'queues', views.TicketQueueViewSet, basename='ticket-queue')
router.register(r'product-categories', views.ProductCategoryViewSet, basename='product-category')
router.register(r'products', views.ProductViewSet, basename='product')
# Register the catch-all route last
router.register(r'', views.TicketViewSet, basename='ticket')

urlpatterns = [
    path('', include(router.urls)),
]


"""
URLs for knowledge app
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'articles', views.KnowledgeBaseViewSet, basename='knowledge')
router.register(r'categories', views.KnowledgeCategoryViewSet, basename='knowledge-category')
router.register(r'tags', views.KnowledgeTagViewSet, basename='knowledge-tag')

urlpatterns = [
    path('', include(router.urls)),
]



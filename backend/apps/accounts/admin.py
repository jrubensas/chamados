"""
Admin for accounts app
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, UserCorporation, UserProfile


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'username', 'first_name', 'last_name', 'is_active', 'is_staff', 'otp_enabled']
    list_filter = ['is_active', 'is_staff', 'is_superuser', 'otp_enabled']
    search_fields = ['email', 'username', 'first_name', 'last_name']
    ordering = ['email']


@admin.register(UserCorporation)
class UserCorporationAdmin(admin.ModelAdmin):
    list_display = ['user', 'corporation', 'is_admin', 'is_active', 'role']
    list_filter = ['is_admin', 'is_active', 'role']
    search_fields = ['user__email', 'corporation__name']


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'phone', 'timezone']
    search_fields = ['user__email']



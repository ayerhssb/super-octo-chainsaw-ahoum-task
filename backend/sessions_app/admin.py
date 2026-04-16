from django.contrib import admin
from .models import Session


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ['title', 'creator', 'category', 'price', 'date', 'status', 'created_at']
    list_filter = ['category', 'status']
    search_fields = ['title', 'description']

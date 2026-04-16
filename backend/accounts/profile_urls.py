from django.urls import path
from . import views

# Profile URLs (mounted at /api/profile/)
urlpatterns = [
    path('', views.profile, name='profile'),
]

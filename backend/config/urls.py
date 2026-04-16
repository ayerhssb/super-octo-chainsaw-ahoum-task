from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('auth/', include('accounts.urls')),
    path('api/sessions/', include('sessions_app.urls')),
    path('api/bookings/', include('bookings.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/uploads/', include('uploads.urls')),
    path('api/profile/', include('accounts.profile_urls')),
]

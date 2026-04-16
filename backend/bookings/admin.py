from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['user', 'session', 'status', 'payment_status', 'amount_paid', 'booked_at']
    list_filter = ['status', 'payment_status']
    search_fields = ['user__username', 'session__title']

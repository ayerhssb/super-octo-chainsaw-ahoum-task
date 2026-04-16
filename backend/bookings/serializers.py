from rest_framework import serializers
from .models import Booking
from sessions_app.serializers import SessionSerializer


class BookingSerializer(serializers.ModelSerializer):
    session_details = SessionSerializer(source='session', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'user', 'session', 'session_details', 'status',
            'payment_status', 'stripe_session_id', 'amount_paid',
            'booked_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'user', 'status', 'payment_status',
            'stripe_session_id', 'amount_paid', 'booked_at', 'updated_at',
        ]


class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ['session']

from rest_framework import serializers
from .models import Session
from accounts.serializers import UserSerializer


class SessionSerializer(serializers.ModelSerializer):
    creator_details = UserSerializer(source='creator', read_only=True)
    booked_count = serializers.ReadOnlyField()
    available_spots = serializers.ReadOnlyField()

    class Meta:
        model = Session
        fields = [
            'id', 'creator', 'creator_details', 'title', 'description',
            'category', 'price', 'duration', 'date', 'time',
            'max_participants', 'image', 'location', 'status',
            'booked_count', 'available_spots',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'creator', 'created_at', 'updated_at']


class SessionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Session
        fields = [
            'title', 'description', 'category', 'price', 'duration',
            'date', 'time', 'max_participants', 'image', 'location',
        ]

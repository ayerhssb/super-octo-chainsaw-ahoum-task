from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Booking
from .serializers import BookingSerializer, BookingCreateSerializer
from accounts.permissions import IsCreator


class BookingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Bookings.
    - Users can create bookings for sessions and view their own bookings.
    - Creators can view bookings for their sessions.
    """
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user).order_by('-booked_at')

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingCreateSerializer
        return BookingSerializer

    def perform_create(self, serializer):
        session = serializer.validated_data['session']

        # Check if already booked
        if Booking.objects.filter(user=self.request.user, session=session).exists():
            from rest_framework.exceptions import ValidationError
            raise ValidationError({'detail': 'You have already booked this session.'})

        # Check availability
        if session.available_spots <= 0:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({'detail': 'This session is fully booked.'})

        # If session is free, auto-confirm
        if session.price == 0:
            serializer.save(
                user=self.request.user,
                status='confirmed',
                payment_status='free',
                amount_paid=0,
            )
        else:
            serializer.save(
                user=self.request.user,
                status='pending',
                payment_status='unpaid',
                amount_paid=session.price,
            )

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a booking."""
        booking = self.get_object()
        if booking.user != request.user:
            return Response(
                {'detail': 'Not your booking.'},
                status=status.HTTP_403_FORBIDDEN
            )
        booking.status = 'cancelled'
        booking.save()
        return Response(BookingSerializer(booking).data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated, IsCreator])
    def creator_bookings(self, request):
        """Get all bookings for sessions created by the authenticated creator."""
        bookings = Booking.objects.filter(
            session__creator=request.user
        ).order_by('-booked_at')
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get active (non-cancelled) bookings for the current user."""
        bookings = Booking.objects.filter(
            user=request.user,
            status__in=['pending', 'confirmed']
        ).order_by('-booked_at')
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def past(self, request):
        """Get past/cancelled bookings for the current user."""
        bookings = Booking.objects.filter(
            user=request.user,
            status='cancelled'
        ).order_by('-booked_at')
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

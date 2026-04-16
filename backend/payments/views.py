import stripe
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from bookings.models import Booking

stripe.api_key = settings.STRIPE_SECRET_KEY


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_checkout_session(request):
    """Create a Stripe Checkout session for a booking."""
    booking_id = request.data.get('booking_id')

    if not booking_id:
        return Response(
            {'error': 'booking_id is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        booking = Booking.objects.get(id=booking_id, user=request.user)
    except Booking.DoesNotExist:
        return Response(
            {'error': 'Booking not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if booking.payment_status == 'paid':
        return Response(
            {'error': 'Booking already paid'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        checkout_session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {
                        'name': booking.session.title,
                        'description': f"{booking.session.duration} min session with {booking.session.creator.username}",
                    },
                    'unit_amount': int(booking.amount_paid * 100),  # Stripe uses cents
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url=f'http://localhost/payment/success?booking_id={booking.id}',
            cancel_url=f'http://localhost/payment/cancel?booking_id={booking.id}',
            metadata={
                'booking_id': str(booking.id),
                'user_id': str(request.user.id),
            },
        )

        booking.stripe_session_id = checkout_session.id
        booking.save()

        return Response({
            'checkout_url': checkout_session.url,
            'session_id': checkout_session.id,
        })

    except stripe.error.StripeError as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def stripe_webhook(request):
    """Handle Stripe webhook events."""
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        return Response(status=status.HTTP_400_BAD_REQUEST)
    except stripe.error.SignatureVerificationError:
        return Response(status=status.HTTP_400_BAD_REQUEST)

    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        booking_id = session.get('metadata', {}).get('booking_id')

        if booking_id:
            try:
                booking = Booking.objects.get(id=booking_id)
                booking.status = 'confirmed'
                booking.payment_status = 'paid'
                booking.stripe_session_id = session['id']
                booking.save()
            except Booking.DoesNotExist:
                pass

    return Response({'status': 'ok'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_payment(request):
    """
    Manually verify a payment status with Stripe as a fallback 
    when webhooks are not configured locally.
    """
    booking_id = request.data.get('booking_id')
    
    if not booking_id:
        return Response(
            {'error': 'booking_id is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
        
    try:
        booking = Booking.objects.get(id=booking_id, user=request.user)
    except Booking.DoesNotExist:
        return Response(
            {'error': 'Booking not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )

    if booking.payment_status == 'paid':
        return Response({'status': 'already_paid', 'booking': booking.id})

    if not booking.stripe_session_id:
        return Response(
            {'error': 'No stripe session associated with this booking'}, 
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        # Check the session status directly with Stripe
        session = stripe.checkout.Session.retrieve(booking.stripe_session_id)
        
        if session.payment_status == 'paid':
            booking.status = 'confirmed'
            booking.payment_status = 'paid'
            booking.save()
            return Response({
                'status': 'confirmed',
                'payment_status': 'paid'
            })
        else:
            return Response({
                'status': booking.status,
                'payment_status': 'unpaid',
                'stripe_status': session.payment_status
            })

    except stripe.error.StripeError as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_400_BAD_REQUEST
        )

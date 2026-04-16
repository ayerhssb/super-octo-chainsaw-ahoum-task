import requests as http_requests
from django.conf import settings
from django.shortcuts import redirect
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CustomUser
from .serializers import UserSerializer, ProfileUpdateSerializer


class AuthRateThrottle(AnonRateThrottle):
    rate = '10/minute'


@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([AuthRateThrottle])
def github_login(request):
    """Redirect to GitHub OAuth authorization page."""
    client_id = settings.GITHUB_CLIENT_ID
    redirect_uri = request.build_absolute_uri('/auth/github/callback/')
    # Override redirect_uri for docker/nginx setups
    redirect_uri = 'http://localhost/auth/github/callback/'
    scope = 'user:email'
    github_auth_url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={client_id}"
        f"&redirect_uri={redirect_uri}"
        f"&scope={scope}"
    )
    return redirect(github_auth_url)


@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([AuthRateThrottle])
def github_callback(request):
    """
    Handle GitHub OAuth callback.
    Exchanges the code for an access token, fetches user info,
    creates or gets the user, and issues JWT tokens.
    """
    code = request.query_params.get('code')
    if not code:
        return Response(
            {'error': 'No code provided'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Exchange code for access token
    token_response = http_requests.post(
        'https://github.com/login/oauth/access_token',
        data={
            'client_id': settings.GITHUB_CLIENT_ID,
            'client_secret': settings.GITHUB_CLIENT_SECRET,
            'code': code,
        },
        headers={'Accept': 'application/json'},
        timeout=10,
    )

    if token_response.status_code != 200:
        return Response(
            {'error': 'Failed to obtain access token'},
            status=status.HTTP_400_BAD_REQUEST
        )

    token_data = token_response.json()
    access_token = token_data.get('access_token')

    if not access_token:
        return Response(
            {'error': 'No access token in response'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Fetch user info from GitHub
    user_response = http_requests.get(
        'https://api.github.com/user',
        headers={
            'Authorization': f'Bearer {access_token}',
            'Accept': 'application/json',
        },
        timeout=10,
    )

    if user_response.status_code != 200:
        return Response(
            {'error': 'Failed to fetch user info'},
            status=status.HTTP_400_BAD_REQUEST
        )

    github_user = user_response.json()
    github_id = str(github_user.get('id'))
    username = github_user.get('login', '')
    email = github_user.get('email', '') or ''
    avatar = github_user.get('avatar_url', '')
    name = github_user.get('name', '') or username

    # If no email from user endpoint, try emails endpoint
    if not email:
        emails_response = http_requests.get(
            'https://api.github.com/user/emails',
            headers={
                'Authorization': f'Bearer {access_token}',
                'Accept': 'application/json',
            },
            timeout=10,
        )
        if emails_response.status_code == 200:
            emails = emails_response.json()
            primary = next(
                (e for e in emails if e.get('primary') and e.get('verified')),
                None
            )
            if primary:
                email = primary['email']

    # Create or get user
    try:
        user = CustomUser.objects.get(github_id=github_id)
        # Update avatar on each login
        user.avatar = avatar
        user.save(update_fields=['avatar'])
    except CustomUser.DoesNotExist:
        user = CustomUser.objects.create_user(
            username=username,
            email=email,
            first_name=name.split(' ')[0] if name else '',
            last_name=' '.join(name.split(' ')[1:]) if name and ' ' in name else '',
            github_id=github_id,
            github_username=username,
            avatar=avatar,
        )

    # Issue JWT tokens
    refresh = RefreshToken.for_user(user)
    refresh['role'] = user.role
    refresh['username'] = user.username

    # Redirect to frontend with tokens
    frontend_url = (
        f"http://localhost/auth/callback"
        f"?access={str(refresh.access_token)}"
        f"&refresh={str(refresh)}"
    )

    return redirect(frontend_url)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    """Get the current authenticated user's profile."""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile(request):
    """View or update to the authenticated user's profile."""
    if request.method == 'GET':
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    serializer = ProfileUpdateSerializer(
        request.user, data=request.data, partial=True
    )
    if serializer.is_valid():
        serializer.save()
        return Response(UserSerializer(request.user).data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

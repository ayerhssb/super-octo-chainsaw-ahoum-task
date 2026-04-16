from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import Session
from .serializers import SessionSerializer, SessionCreateSerializer
from accounts.permissions import IsCreator, IsOwnerOrReadOnly


class SessionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Sessions.
    - List/Retrieve: Anyone (public catalog)
    - Create: Creators only
    - Update/Delete: Session owner only
    """
    queryset = Session.objects.filter(status='active')
    serializer_class = SessionSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'category', 'location']
    ordering_fields = ['created_at', 'price', 'date']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        if self.action == 'create':
            return [permissions.IsAuthenticated(), IsCreator()]
        return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]

    def get_serializer_class(self):
        if self.action == 'create':
            return SessionCreateSerializer
        return SessionSerializer

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)

    def get_queryset(self):
        qs = Session.objects.all()
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category=category)
        # If not authenticated or action is list, show only active
        if self.action == 'list' and not self.request.query_params.get('mine'):
            qs = qs.filter(status='active')
        return qs

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated, IsCreator])
    def mine(self, request):
        """Get sessions created by the authenticated creator."""
        sessions = Session.objects.filter(creator=request.user).order_by('-created_at')
        serializer = self.get_serializer(sessions, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def all_sessions(self, request):
        """Get all active sessions without pagination for the catalog."""
        sessions = Session.objects.filter(status='active').order_by('-created_at')
        serializer = self.get_serializer(sessions, many=True)
        return Response(serializer.data)

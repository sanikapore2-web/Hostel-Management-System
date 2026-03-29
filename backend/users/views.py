from rest_framework import viewsets, permissions
from .models import User
from .serializers import UserSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return User.objects.none()
        
        # Admin can see all users
        if user.role == 'ADMIN' or user.is_staff:
            return User.objects.all()
        
        # Student can only see their own profile
        return User.objects.filter(id=user.id)

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_update(self, serializer):
        # Prevent students from changing their role to ADMIN
        if self.request.user.role == 'STUDENT' and 'role' in self.request.data:
            if self.request.data['role'] != 'STUDENT':
                raise permissions.PermissionDenied("Students cannot change their own role.")
        serializer.save()


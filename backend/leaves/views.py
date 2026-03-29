from rest_framework import viewsets, permissions
from .models import LeaveRequest
from .serializers import LeaveRequestSerializer

class LeaveRequestViewSet(viewsets.ModelViewSet):
    queryset = LeaveRequest.objects.all()
    serializer_class = LeaveRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = LeaveRequest.objects.all().order_by('-created_at')
        if user.role == 'STUDENT':
            return queryset.filter(student=user)
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role == 'STUDENT':
            serializer.save(student=self.request.user)
        else:
            serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role == 'STUDENT':
            raise permissions.PermissionDenied("Students cannot modify existing leave requests.")
        serializer.save()

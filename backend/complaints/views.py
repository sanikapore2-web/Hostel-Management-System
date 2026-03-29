from rest_framework import viewsets, permissions
from django.utils import timezone
from .models import Complaint
from .serializers import ComplaintSerializer

class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all()
    serializer_class = ComplaintSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Complaint.objects.all().order_by('-created_at')
        if user.role == 'STUDENT':
            return queryset.filter(student=user)
        return queryset

    def perform_create(self, serializer):
        # Automatically set student to current user if student role
        if self.request.user.role == 'STUDENT':
            serializer.save(student=self.request.user)
        else:
            serializer.save()

    def perform_update(self, serializer):
        # Only admin can update complaints (e.g. status)
        if self.request.user.role == 'STUDENT':
            raise permissions.PermissionDenied("Students cannot modify existing complaints.")
            
        instance = serializer.save()
        if instance.status == 'RESOLVED' and not instance.resolved_at:
            instance.resolved_at = timezone.now()
            instance.save()

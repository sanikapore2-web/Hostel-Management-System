from rest_framework import viewsets, permissions
from .models import FeeRecord
from .serializers import FeeRecordSerializer

class FeeRecordViewSet(viewsets.ModelViewSet):
    queryset = FeeRecord.objects.all()
    serializer_class = FeeRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = FeeRecord.objects.all().order_by('-due_date')
        if user.role == 'STUDENT':
            return queryset.filter(student=user)
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role == 'STUDENT':
            raise permissions.PermissionDenied("Students cannot create fee records.")
        serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role == 'STUDENT':
            raise permissions.PermissionDenied("Students cannot modify fee records.")
        serializer.save()

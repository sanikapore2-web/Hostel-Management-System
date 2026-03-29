from rest_framework import viewsets, permissions
from .models import Hostel, Room, RoomAllocation
from .serializers import HostelSerializer, RoomSerializer, RoomAllocationSerializer

class HostelViewSet(viewsets.ModelViewSet):
    queryset = Hostel.objects.all()
    serializer_class = HostelSerializer
    permission_classes = [permissions.IsAuthenticated]

class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [permissions.IsAuthenticated]

class RoomAllocationViewSet(viewsets.ModelViewSet):
    queryset = RoomAllocation.objects.all()
    serializer_class = RoomAllocationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        # Additional logic to update room occupancy could be added here or via signals
        allocation = serializer.save()
        room = allocation.room
        room.current_occupancy += 1
        room.save()
    
    def perform_destroy(self, instance):
        room = instance.room
        room.current_occupancy = max(0, room.current_occupancy - 1)
        room.save()
        instance.delete()

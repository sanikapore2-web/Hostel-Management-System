from rest_framework import serializers
from .models import Hostel, Room, RoomAllocation

class HostelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hostel
        fields = '__all__'

class RoomSerializer(serializers.ModelSerializer):
    is_full = serializers.ReadOnlyField()
    hostel_name = serializers.CharField(source='hostel.name', read_only=True)
    hostel_type = serializers.CharField(source='hostel.hostel_type', read_only=True)
    occupied_beds = serializers.SerializerMethodField()
    
    class Meta:
        model = Room
        fields = ['id', 'hostel', 'hostel_name', 'hostel_type', 'room_number', 'capacity', 'current_occupancy', 'is_full', 'occupied_beds']

    def get_occupied_beds(self, obj):
        return list(obj.allocations.values_list('bed_number', flat=True))

class RoomAllocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoomAllocation
        fields = '__all__'
        
    def validate(self, data):
        room = data.get('room')
        if room and room.is_full:
            raise serializers.ValidationError("This room is already at full capacity.")
        return data

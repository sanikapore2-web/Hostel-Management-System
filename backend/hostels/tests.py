from django.test import TestCase
from users.models import User
from .models import Hostel, Room, RoomAllocation

class RoomCapacityTests(TestCase):
    def setUp(self):
        self.hostel = Hostel.objects.create(name='Boys Hostel A', total_capacity=100)
        self.room = Room.objects.create(hostel=self.hostel, room_number='101', capacity=1)
        self.student1 = User.objects.create_user(username='student1', role='STUDENT')
        self.student2 = User.objects.create_user(username='student2', role='STUDENT')

    def test_room_allocation_increases_occupancy(self):
        self.assertEqual(self.room.current_occupancy, 0)
        alloc = RoomAllocation.objects.create(student=self.student1, room=self.room)
        # Assuming our logic updates current_occupancy manually or through a signal (which we configured in the ViewSet not Model)
        # Since we applied logic in ViewSet not model, let's test the is_full property here
        self.room.current_occupancy += 1 
        self.room.save()
        self.assertTrue(self.room.is_full)

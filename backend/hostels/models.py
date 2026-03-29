from django.db import models
from django.utils import timezone
from users.models import User

class Hostel(models.Model):
    HOSTEL_TYPES = (
        ('BOYS', 'Boys Hostel'),
        ('GIRLS', 'Girls Hostel'),
    )
    name = models.CharField(max_length=100)
    hostel_type = models.CharField(max_length=10, choices=HOSTEL_TYPES, default='BOYS')
    total_capacity = models.PositiveIntegerField()
    
    def __str__(self):
        return self.name

class Room(models.Model):
    hostel = models.ForeignKey(Hostel, on_delete=models.CASCADE, related_name='rooms')
    room_number = models.CharField(max_length=20)
    capacity = models.PositiveIntegerField(default=1)
    current_occupancy = models.PositiveIntegerField(default=0)
    
    class Meta:
        unique_together = ('hostel', 'room_number')
        
    def __str__(self):
        return f"Room {self.room_number} - {self.hostel.name}"
        
    @property
    def is_full(self):
        return self.current_occupancy >= self.capacity

class RoomAllocation(models.Model):
    student = models.OneToOneField(User, on_delete=models.CASCADE, limit_choices_to={'role': 'STUDENT'}, related_name='room_allocation')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='allocations')
    bed_number = models.CharField(max_length=20, blank=True, null=True, help_text="e.g. Bed A, Bed 1")
    admission_date = models.DateField(default=timezone.now)
    allocated_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.student.username} allocated to {self.room} ({self.bed_number})"

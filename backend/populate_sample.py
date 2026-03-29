import os
import django
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User
from hostels.models import Room, RoomAllocation
from fees.models import FeeRecord
from access.models import AccessLog

def setup_sample_student():
    student, _ = User.objects.get_or_create(username='student1')
    student.set_password('student123')
    student.first_name = "Amit"
    student.last_name = "Kumar"
    student.role = 'STUDENT'
    student.save()

    # Create a Room if it doesn't exist
    room, _ = Room.objects.get_or_create(room_number='A-101', defaults={'block': 'Block A', 'floor': 'Floor 1', 'capacity': 3})
    
    # Assign Student to Room
    RoomAllocation.objects.get_or_create(student=student, room=room)

    # Create a Fee Record
    FeeRecord.objects.get_or_create(
        student=student,
        amount=50000,
        fee_type='ADMISSION',
        due_date=date.today() + timedelta(days=30),
        status='UNPAID'
    )

    print(f"Sample data created for: {student.username}")

if __name__ == "__main__":
    setup_sample_student()

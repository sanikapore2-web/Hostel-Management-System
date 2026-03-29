import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User
from hostels.models import RoomAllocation
from fees.models import FeeRecord
from access.models import AccessLog

student = User.objects.filter(role='STUDENT').first()

if student:
    print(f"--- Student Login Details ---")
    print(f"Username: {student.username}")
    print(f"Password: student123 (Default Password)")
    print(f"\n--- Student Profile Data ---")
    print(f"Full Name: {student.get_full_name() or 'Not Set'}")
    print(f"Email: {student.email or 'Not Set'}")
    
    # Room Data
    alloc = getattr(student, 'room_allocation', None)
    print(f"Room: {alloc.room.room_number if (alloc and alloc.room) else 'Not Assigned'}")
    
    # Fee Data
    fee = FeeRecord.objects.filter(student=student).first()
    if fee:
        print(f"Fees: Total ₹{fee.amount}, Status: {fee.get_status_display()}")
    else:
        print("Fees: No records found")
        
    # Attendance Data
    log_count = AccessLog.objects.filter(student=student).count()
    print(f"Attendance: {log_count} total scans recorded")
else:
    print("No student accounts found in the system.")

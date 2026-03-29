from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from users.models import User, StudentProfile
from hostels.models import Hostel, Room, RoomAllocation
from access.models import AccessLog
from complaints.models import Complaint
from leaves.models import LeaveRequest

class Command(BaseCommand):
    help = 'Seeds the database with sample hostel data'

    def handle(self, *args, **options):
        self.stdout.write('🌱 Seeding database...\n')

        # --- Create Hostel ---
        hostel, _ = Hostel.objects.get_or_create(
            name='Smart Hostel Campus',
            defaults={'total_capacity': 16}
        )
        self.stdout.write(f'  ✅ Hostel: {hostel.name}')

        # --- Create Rooms ---
        rooms_data = [
            {'number': 'A-101', 'capacity': 3},
            {'number': 'A-102', 'capacity': 3},
            {'number': 'A-201', 'capacity': 2},
            {'number': 'B-101', 'capacity': 3},
            {'number': 'B-205', 'capacity': 2},
            {'number': 'C-108', 'capacity': 3},
        ]
        rooms = {}
        for rd in rooms_data:
            room, _ = Room.objects.get_or_create(
                hostel=hostel,
                room_number=rd['number'],
                defaults={'capacity': rd['capacity'], 'current_occupancy': 0}
            )
            rooms[rd['number']] = room
        self.stdout.write(f'  ✅ Rooms: {len(rooms)} created')

        # --- Create Students ---
        students_data = [
            {'username': 'rahul.sharma', 'first_name': 'Rahul', 'last_name': 'Sharma', 'email': 'rahul.sharma@college.edu', 'room': 'A-101'},
            {'username': 'priya.patel', 'first_name': 'Priya', 'last_name': 'Patel', 'email': 'priya.patel@college.edu', 'room': 'A-101'},
            {'username': 'amit.kumar', 'first_name': 'Amit', 'last_name': 'Kumar', 'email': 'amit.kumar@college.edu', 'room': 'A-102'},
            {'username': 'sneha.gupta', 'first_name': 'Sneha', 'last_name': 'Gupta', 'email': 'sneha.gupta@college.edu', 'room': 'A-102'},
            {'username': 'vikram.singh', 'first_name': 'Vikram', 'last_name': 'Singh', 'email': 'vikram.singh@college.edu', 'room': 'A-102'},
            {'username': 'meera.iyer', 'first_name': 'Meera', 'last_name': 'Iyer', 'email': 'meera.iyer@college.edu', 'room': 'A-201'},
            {'username': 'arjun.verma', 'first_name': 'Arjun', 'last_name': 'Verma', 'email': 'arjun.verma@college.edu', 'room': 'B-205'},
            {'username': 'ananya.rao', 'first_name': 'Ananya', 'last_name': 'Rao', 'email': 'ananya.rao@college.edu', 'room': 'B-205'},
            {'username': 'ravi.patil', 'first_name': 'Ravi', 'last_name': 'Patil', 'email': 'ravi.patil@college.edu', 'room': 'C-108'},
        ]

        student_users = []
        for sd in students_data:
            room_num = sd.pop('room')
            user, created = User.objects.get_or_create(
                username=sd['username'],
                defaults={**sd, 'role': 'STUDENT'}
            )
            if created:
                user.set_password('student123')
                user.save()
                StudentProfile.objects.get_or_create(
                    user=user,
                    defaults={'course': 'B.Tech Computer Science', 'batch': '2021-2025'}
                )
                # Allocate room
                room = rooms[room_num]
                RoomAllocation.objects.get_or_create(student=user, defaults={'room': room})
                room.current_occupancy += 1
                room.save()
            student_users.append(user)

        self.stdout.write(f'  ✅ Students: {len(student_users)} created')

        # --- Create Access Logs (today) ---
        now = timezone.now()
        today_8am = now.replace(hour=8, minute=0, second=0, microsecond=0)

        access_data = [
            {'student': student_users[0], 'entry_time': today_8am.replace(hour=8, minute=45), 'status': 'ON_TIME'},
            {'student': student_users[1], 'entry_time': today_8am.replace(hour=9, minute=10), 'status': 'ON_TIME'},
            {'student': student_users[2], 'entry_time': today_8am.replace(hour=22, minute=45), 'status': 'LATE'},
            {'student': student_users[3], 'entry_time': today_8am.replace(hour=7, minute=55), 'status': 'ON_TIME'},
            {'student': student_users[4], 'entry_time': today_8am.replace(hour=23, minute=30), 'status': 'LATE'},
            {'student': student_users[5], 'entry_time': today_8am.replace(hour=8, minute=20), 'status': 'ON_TIME'},
            {'student': student_users[6], 'entry_time': today_8am.replace(hour=9, minute=5), 'status': 'ON_TIME'},
            {'student': student_users[7], 'entry_time': today_8am.replace(hour=21, minute=50), 'status': 'ON_TIME'},
        ]

        log_count = 0
        for ad in access_data:
            _, created = AccessLog.objects.get_or_create(
                student=ad['student'],
                entry_time=ad['entry_time'],
                defaults={'status': ad['status']}
            )
            if created:
                log_count += 1
        self.stdout.write(f'  ✅ Access Logs: {log_count} created')

        # --- Create Complaints ---
        complaints_data = [
            {'student': student_users[0], 'title': 'WiFi not working', 'description': 'WiFi in Block A is very slow since yesterday.', 'status': 'OPEN'},
            {'student': student_users[1], 'title': 'Broken window latch', 'description': 'The window latch in room A-101 is broken.', 'status': 'OPEN'},
            {'student': student_users[3], 'title': 'Water heater issue', 'description': 'Water heater in bathroom not heating properly.', 'status': 'IN_PROGRESS'},
            {'student': student_users[5], 'title': 'Noisy roommate', 'description': 'Roommate plays loud music after midnight.', 'status': 'OPEN'},
            {'student': student_users[6], 'title': 'AC leak', 'description': 'Air conditioner is leaking water', 'status': 'RESOLVED', 'resolved_at': now - timedelta(hours=5)},
        ]

        comp_count = 0
        for cd in complaints_data:
            resolved = cd.pop('resolved_at', None)
            _, created = Complaint.objects.get_or_create(
                student=cd['student'],
                title=cd['title'],
                defaults={**cd, 'resolved_at': resolved}
            )
            if created:
                comp_count += 1
        self.stdout.write(f'  ✅ Complaints: {comp_count} created')

        # --- Create Leave Requests ---
        leaves_data = [
            {'student': student_users[3], 'start_date': (now + timedelta(days=2)).date(), 'end_date': (now + timedelta(days=5)).date(), 'reason': 'Family function at home', 'status': 'PENDING'},
            {'student': student_users[8], 'start_date': (now + timedelta(days=1)).date(), 'end_date': (now + timedelta(days=3)).date(), 'reason': 'Medical appointment', 'status': 'PENDING'},
            {'student': student_users[0], 'start_date': (now + timedelta(days=7)).date(), 'end_date': (now + timedelta(days=10)).date(), 'reason': 'Home visit', 'status': 'PENDING'},
        ]

        leave_count = 0
        for ld in leaves_data:
            _, created = LeaveRequest.objects.get_or_create(
                student=ld['student'],
                start_date=ld['start_date'],
                defaults=ld
            )
            if created:
                leave_count += 1
        self.stdout.write(f'  ✅ Leave Requests: {leave_count} created')

        self.stdout.write(self.style.SUCCESS('\n🎉 Database seeded successfully!'))
        self.stdout.write(f'\n  Summary:')
        self.stdout.write(f'  • {User.objects.filter(role="STUDENT").count()} students')
        self.stdout.write(f'  • {Room.objects.count()} rooms')
        self.stdout.write(f'  • {AccessLog.objects.count()} access logs')
        self.stdout.write(f'  • {Complaint.objects.filter(status="OPEN").count()} open complaints')
        self.stdout.write(f'  • {LeaveRequest.objects.filter(status="PENDING").count()} pending leaves')

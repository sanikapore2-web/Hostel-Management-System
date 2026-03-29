from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Sum, Avg, F
from django.utils import timezone
from datetime import timedelta
from users.models import User
from hostels.models import Room
from access.models import AccessLog
from complaints.models import Complaint
from leaves.models import LeaveRequest

class DashboardAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # --- IF USER IS STUDENT: Personal Dashboard ---
        if user.role == 'STUDENT':
            # Get room allocation
            room_num = "No Room Allocated"
            hostel_name = "-"
            bed_num = "-"
            alloc = getattr(user, 'room_allocation', None)
            if alloc:
                room_num = alloc.room.room_number
                hostel_name = alloc.room.hostel.name
                bed_num = alloc.bed_number or "-"
            
            # Own attendance today
            today = timezone.now().date()
            is_present = AccessLog.objects.filter(student=user, entry_time__date=today).exists()
            
            # Fee summary
            from fees.models import FeeRecord
            total_fees = FeeRecord.objects.filter(student=user).aggregate(total=Sum('amount'))['total'] or 0
            paid_fees = FeeRecord.objects.filter(student=user, status='PAID').aggregate(total=Sum('amount'))['total'] or 0
            due_fees = total_fees - paid_fees
            
            # Own Complaints
            open_complaints = Complaint.objects.filter(student=user, status='OPEN').count()
            
            # Own Activity
            recent_logs = AccessLog.objects.filter(student=user).order_by('-entry_time')[:5]
            recent_activity = []
            for log in recent_logs:
                recent_activity.append({
                    'status': log.status,
                    'timestamp': log.entry_time.strftime('%I:%M %p') if log.entry_time else '',
                    'date': log.entry_time.strftime('%Y-%m-%d') if log.entry_time else '',
                })

            return Response({
                'role': 'STUDENT',
                'fullName': user.get_full_name() or user.username,
                'roomNumber': room_num,
                'hostelName': hostel_name,
                'bedNumber': bed_num,
                'isPresentToday': is_present,
                'feeStatus': {
                    'total': float(total_fees),
                    'paid': float(paid_fees),
                    'due': float(due_fees)
                },
                'pendingComplaints': open_complaints,
                'recentActivity': recent_activity
            })

        # --- IF USER IS ADMIN: Full Hostel Dashboard (Original Logic) ---
        if not user.is_staff and user.role != 'ADMIN':
             return Response({'error': 'Unauthorized'}, status=403)

        # 2) Full Hostel Dashboard Stats
        total_students = User.objects.filter(role='STUDENT').count()
        today = timezone.now().date()
        
        # Attendance stats
        present_today = AccessLog.objects.filter(
            entry_time__date=today
        ).values('student').distinct().count()
        
        late_entries_today = AccessLog.objects.filter(entry_time__date=today, status='LATE').count()
        
        # Room stats
        total_capacity = Room.objects.aggregate(total=Sum('capacity'))['total'] or 1
        total_occupancy = Room.objects.aggregate(total=Sum('current_occupancy'))['total'] or 0
        occupancy_percent = round((total_occupancy / total_capacity) * 100, 1)

        # Fee stats (New)
        from fees.models import FeeRecord
        fees_collected = FeeRecord.objects.filter(status='PAID').aggregate(total=Sum('amount'))['total'] or 0
        fees_pending = FeeRecord.objects.filter(status='UNPAID').aggregate(total=Sum('amount'))['total'] or 0

        pending_complaints = Complaint.objects.filter(status='OPEN').count()
        pending_leaves = LeaveRequest.objects.filter(status='PENDING').count()
        
        recent_logs = AccessLog.objects.select_related('student').order_by('-entry_time')[:10]
        recent_activity = []
        for log in recent_logs:
            recent_activity.append({
                'student_name': log.student.get_full_name() or log.student.username,
                'status': log.status,
                'timestamp': log.entry_time.strftime('%I:%M %p') if log.entry_time else '',
                'date': log.entry_time.strftime('%Y-%m-%d') if log.entry_time else '',
            })

        return Response({
            'role': 'ADMIN',
            'total_students': total_students,
            'present_today': present_today,
            'late_entries_today': late_entries_today,
            'hostel_occupancy_percentage': occupancy_percent,
            'fees_collected': float(fees_collected),
            'fees_pending': float(fees_pending),
            'pending_complaints': pending_complaints,
            'pending_leaves': pending_leaves,
            'recent_activity': recent_activity,
        })

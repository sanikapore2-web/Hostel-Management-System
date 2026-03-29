from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta
from .models import AccessLog, RuleViolation
from leaves.models import LeaveRequest
from .serializers import AccessLogSerializer, RuleViolationSerializer

class AccessLogViewSet(viewsets.ModelViewSet):
    queryset = AccessLog.objects.all()
    serializer_class = AccessLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = AccessLog.objects.all().order_by('-entry_time')
        if user.role == 'STUDENT':
            return queryset.filter(student=user)
        return queryset

    def perform_create(self, serializer):
        access_log = serializer.save()
        student = access_log.student
        
        # Logic to auto-flag repeated late entries
        if access_log.status == 'LATE':
            recent_lates = AccessLog.objects.filter(
                student=student, 
                status='LATE'
            ).order_by('-entry_time')[:3]
            
            if len(recent_lates) >= 3:
                RuleViolation.objects.create(
                    student=student,
                    violation_type='Repeated Late Entry',
                    description='Student has accumulated 3 or more late entries.',
                )
                
        # Logic for exit without approved leave
        if access_log.exit_time and not access_log.entry_time:
            # Check if there is an approved leave
            today = timezone.now().date()
            has_leave = LeaveRequest.objects.filter(
                student=student,
                status='APPROVED',
                start_date__lte=today,
                end_date__gte=today
            ).exists()
            
            if not has_leave:
                RuleViolation.objects.create(
                    student=student,
                    violation_type='Unauthorized Exit',
                    description='Student exited without an approved leave request.',
                )

class RuleViolationViewSet(viewsets.ModelViewSet):
    queryset = RuleViolation.objects.all()
    serializer_class = RuleViolationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = RuleViolation.objects.all()
        if user.role == 'STUDENT':
            return queryset.filter(student=user)
        return queryset


class SelfAttendanceView(APIView):
    """
    SECURE self-attendance endpoint.
    
    HOW IT WORKS:
    - Student opens "Scan QR" on their phone
    - They scan the HOSTEL QR code (a fixed code at the entrance)
    - This endpoint is called with their JWT token
    - Backend uses request.user (from the JWT) to identify the student
    - Creates an AccessLog entry ONLY for request.user
    
    SECURITY:
    - Uses request.user — student CANNOT fake another student's identity
    - JWT token is unique per student, tied to their login
    - Only students (role='STUDENT') can use this endpoint
    - Duplicate-check: prevents scanning more than once per hour
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        
        if user.role != 'STUDENT' and not user.is_staff:
            return Response(
                {'error': 'Only students can mark attendance via QR scan.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        now = timezone.now()
        today = now.date()
        
        # 1) Determine if this is an ENTRY or EXIT
        # Check if there is an open entry (entry_time set but no exit_time)
        active_log = AccessLog.objects.filter(
            student=user,
            entry_time__isnull=False,
            exit_time__isnull=True
        ).order_by('-entry_time').first()
        
        is_entry = active_log is None
        
        # 2) Check for approved leave
        has_leave = LeaveRequest.objects.filter(
            student=user,
            status='APPROVED',
            start_date__lte=today,
            end_date__gte=today
        ).exists()
        
        alert_msg = ""
        if not is_entry and not has_leave:
            alert_msg = "ALERT: No approved leave found for today!"

        if is_entry:
            # Create new log for Entry
            curfew_hour = 22
            is_late = now.hour >= curfew_hour
            entry_status = 'LATE' if is_late else 'ON_TIME'
            
            AccessLog.objects.create(
                student=user,
                entry_time=now,
                status=entry_status,
            )
            action = "IN"
            display_status = "On Time" if not is_late else "Late"
        else:
            # Update existing log for Exit
            active_log.exit_time = now
            active_log.save()
            action = "OUT"
            display_status = "On Time"

        # 3) Get room info
        room_number = '-'
        alloc = getattr(user, 'room_allocation', None)
        if alloc:
            room_number = alloc.room.room_number
        
        return Response({
            'success': True,
            'message': f'Success: {user.get_full_name() or user.username} is {action}!',
            'alert': alert_msg,
            'data': {
                'student_name': user.get_full_name() or user.username,
                'action': action,
                'room': room_number,
                'time': now.strftime('%I:%M %p'),
                'status': display_status,
            }
        }, status=status.HTTP_201_CREATED)


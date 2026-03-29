from rest_framework import serializers
from .models import AccessLog, RuleViolation

class AccessLogSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    room_number = serializers.SerializerMethodField()

    class Meta:
        model = AccessLog
        fields = ['id', 'student', 'student_name', 'room_number', 'entry_time', 'exit_time', 'status']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username

    def get_room_number(self, obj):
        alloc = getattr(obj.student, 'room_allocation', None)
        if alloc:
            return alloc.room.room_number
        return '-'

class RuleViolationSerializer(serializers.ModelSerializer):
    class Meta:
        model = RuleViolation
        fields = '__all__'

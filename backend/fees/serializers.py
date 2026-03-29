from rest_framework import serializers
from .models import FeeRecord

class FeeRecordSerializer(serializers.ModelSerializer):
    student_username = serializers.CharField(source='student.username', read_only=True)
    
    class Meta:
        model = FeeRecord
        fields = ['id', 'student', 'student_username', 'amount', 'fee_type', 'status', 'payment_mode', 'due_date', 'paid_at']

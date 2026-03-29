from rest_framework import serializers
from .models import Notice

class NoticeSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    
    class Meta:
        model = Notice
        fields = ['id', 'title', 'content', 'priority', 'created_at', 'created_by', 'created_by_name']
        read_only_fields = ['created_by']

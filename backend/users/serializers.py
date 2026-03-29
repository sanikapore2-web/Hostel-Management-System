from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, StudentProfile

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        # If user is staff/superuser, always return ADMIN role
        if self.user.is_staff or self.user.is_superuser:
            data['role'] = 'ADMIN'
        else:
            data['role'] = self.user.role
        data['username'] = self.user.username
        data['user_id'] = self.user.id
        return data

class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = ['parent_contact', 'course', 'batch', 'qr_code']

class UserSerializer(serializers.ModelSerializer):
    student_profile = StudentProfileSerializer(required=False)
    room_number = serializers.SerializerMethodField()
    hostel_name = serializers.SerializerMethodField()
    bed_number = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'gender', 'student_profile', 'password', 'room_number', 'hostel_name', 'bed_number']
        extra_kwargs = {'password': {'write_only': True}}
        
    def get_room_number(self, obj):
        if hasattr(obj, 'room_allocation'):
            return obj.room_allocation.room.room_number
        return None

    def get_hostel_name(self, obj):
        if hasattr(obj, 'room_allocation'):
            return obj.room_allocation.room.hostel.name
        return None

    def get_bed_number(self, obj):
        if hasattr(obj, 'room_allocation'):
            return obj.room_allocation.bed_number
        return None
        
    def create(self, validated_data):
        profile_data = validated_data.pop('student_profile', {})
        password = validated_data.pop('password', 'defaultpassword')
        user = User.objects.create_user(password=password, **validated_data)
        if user.role == 'STUDENT':
            StudentProfile.objects.create(user=user, **profile_data)
        return user

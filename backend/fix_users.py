import os
import django

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

def fix_users():
    # 1. Create/Reset Admin
    admin_user, created = User.objects.get_or_create(username='admin')
    admin_user.set_password('admin123')
    admin_user.role = 'ADMIN'
    admin_user.is_staff = True
    admin_user.is_superuser = True
    admin_user.save()
    print(f"Admin 'admin' {'created' if created else 'reset'}. Password: admin123")

    # 2. Create/Reset Student
    student_user, created = User.objects.get_or_create(username='student1')
    student_user.set_password('student123')
    student_user.role = 'STUDENT'
    student_user.is_staff = False
    student_user.is_superuser = False
    student_user.save()
    print(f"Student 'student1' {'created' if created else 'reset'}. Password: student123")

    print("\nAll users verified. You can now login.")

if __name__ == "__main__":
    fix_users()

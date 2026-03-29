import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from notices.models import Notice
from users.models import User

def create_sample_notice():
    admin = User.objects.filter(role='ADMIN').first()
    if not admin:
        print("No admin found.")
        return
        
    Notice.objects.create(
        title="Hostel Annual Fest 2026",
        content="Join us for the annual fest on March 25th. Register at the warden office.",
        priority='HIGH',
        created_by=admin
    )
    Notice.objects.create(
        title="Mess Timings Updated",
        content="Breakfast: 8:00 AM - 10:00 AM, Dinner: 8:00 PM - 10:30 PM.",
        priority='MEDIUM',
        created_by=admin
    )
    print("Sample notices created.")

if __name__ == "__main__":
    create_sample_notice()

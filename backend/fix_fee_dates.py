import os
import django
from datetime import date, datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User
from fees.models import FeeRecord

def fix_fee_data():
    # 1. Ravi Patil: Date 2026-02-23
    ravi = User.objects.filter(username='ravi.patil').first()
    if ravi:
        # Update existing or create
        FeeRecord.objects.filter(student=ravi).delete() # Clear old ones for clean test
        FeeRecord.objects.create(
            student=ravi,
            amount=25000.00,
            fee_type='ADMISSION',
            due_date=date(2026, 2, 23),
            status='PAID',
            payment_mode='ONLINE',
            paid_at=datetime(2026, 2, 23, 10, 30)
        )
        print("Updated Ravi Patil's fee record to 2026-02-23.")
    else:
        print("Ravi Patil not found.")

    # 2. Amit Kumar (student1): 25000 paid on 2025-12-02
    amit = User.objects.filter(username='student1').first()
    if amit:
        FeeRecord.objects.filter(student=amit).delete() # Clear old ones
        FeeRecord.objects.create(
            student=amit,
            amount=25000.00,
            fee_type='ADMISSION',
            due_date=date(2025, 12, 2),
            status='PAID',
            payment_mode='ONLINE',
            paid_at=datetime(2025, 12, 2, 14, 0)
        )
        print("Updated Amit Kumar's fee record to 2025-12-02.")
    else:
        print("Amit Kumar (student1) not found.")

if __name__ == "__main__":
    fix_fee_data()

import os
import django
from datetime import date, datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User
from fees.models import FeeRecord

def update_ravi_fees():
    student = User.objects.filter(username='ravi.patil').first()
    if not student:
        print("Error: Student 'ravi.patil' not found in database.")
        return

    # Update or create the fee record as PAID
    fee, created = FeeRecord.objects.get_or_create(
        student=student,
        fee_type='ADMISSION',
        defaults={
            'amount': 25000.00,
            'due_date': date.today(),
            'status': 'PAID',
            'payment_mode': 'ONLINE',
            'paid_at': datetime.now()
        }
    )

    if not created:
        fee.status = 'PAID'
        fee.payment_mode = 'ONLINE'
        fee.paid_at = datetime.now()
        fee.save()
        print(f"Updated existing fee record for {student.username} to PAID.")
    else:
        print(f"Created new PAID fee record for {student.username}.")

if __name__ == "__main__":
    update_ravi_fees()

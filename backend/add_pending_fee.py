import os
import django
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User
from fees.models import FeeRecord

def add_ravi_mess_fees():
    student = User.objects.get(username='ravi.patil')
    
    # Add an UNPAID Mess fee
    fee, created = FeeRecord.objects.get_or_create(
        student=student,
        fee_type='MESS',
        amount=5000.00,
        defaults={
            'due_date': date.today() + timedelta(days=5),
            'status': 'UNPAID'
        }
    )
    if created:
        print("Created UNPAID Mess fee for Ravi Patil.")
    else:
        print("Mess fee for Ravi already exists.")

if __name__ == "__main__":
    add_ravi_mess_fees()

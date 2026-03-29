from django.db import models
from users.models import User

class FeeRecord(models.Model):
    FEE_TYPES = (
        ('ADMISSION', 'Admission'),
        ('MESS', 'Mess'),
        ('FINE', 'Fine'),
    )
    STATUS_CHOICES = (
        ('PAID', 'Paid'),
        ('UNPAID', 'Unpaid'),
    )
    PAYMENT_MODES = (
        ('CASH', 'Cash'),
        ('ONLINE', 'Online'),
    )
    
    student = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'role': 'STUDENT'}, related_name='fee_records')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    fee_type = models.CharField(max_length=20, choices=FEE_TYPES)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='UNPAID')
    payment_mode = models.CharField(max_length=10, choices=PAYMENT_MODES, blank=True, null=True)
    due_date = models.DateField()
    paid_at = models.DateTimeField(blank=True, null=True)
    
    def __str__(self):
        return f"{self.student.username} - {self.fee_type}: {self.amount} ({self.status})"

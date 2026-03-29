from django.db import models
from users.models import User

class AccessLog(models.Model):
    STATUS_CHOICES = (
        ('ON_TIME', 'On Time'),
        ('LATE', 'Late'),
    )
    student = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'role': 'STUDENT'}, related_name='access_logs')
    entry_time = models.DateTimeField(blank=True, null=True)
    exit_time = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='ON_TIME')
    
    def __str__(self):
        return f"{self.student.username} - Entry: {self.entry_time} - Status: {self.status}"

class RuleViolation(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'role': 'STUDENT'}, related_name='violations')
    violation_type = models.CharField(max_length=100)
    description = models.TextField()
    date = models.DateTimeField(auto_now_add=True)
    penalty = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    resolved = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.student.username} - {self.violation_type}"

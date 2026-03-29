from django.db import models
from django.conf import settings

class Visitor(models.Model):
    name = models.CharField(max_length=100)
    relation = models.CharField(max_length=50, help_text="Relation with student (e.g. Father, Brother)")
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, limit_choices_to={'role': 'STUDENT'})
    phone_number = models.CharField(max_length=15)
    in_time = models.DateTimeField(auto_now_add=True)
    out_time = models.DateTimeField(null=True, blank=True)
    reason = models.TextField()

    def __str__(self):
        return f"{self.name} (Visitor of {self.student.username})"

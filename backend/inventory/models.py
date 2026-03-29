from django.db import models

class InventoryItem(models.Model):
    STATUS_CHOICES = [
        ('GOOD', 'Good Condition'),
        ('REPAIR', 'Needs Repair'),
        ('LOST', 'Lost/Missing'),
    ]

    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, help_text="e.g. Furniture, Electronics")
    room = models.ForeignKey('hostels.Room', on_delete=models.SET_NULL, null=True, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='GOOD')
    last_maintained = models.DateField(auto_now=True)

    def __str__(self):
        return f"{self.name} - {self.room.room_number if self.room else 'Unallocated'}"

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from visitors.models import Visitor
from inventory.models import InventoryItem
from users.models import User
from hostels.models import Room

def populate_advanced():
    ravi = User.objects.filter(username='ravi.patil').first()
    amit = User.objects.filter(username='student1').first()
    room = Room.objects.first()

    if ravi:
        Visitor.objects.create(
            name="Mr. Suresh Patil",
            relation="Father",
            student=ravi,
            phone_number="9876543210",
            reason="Monthly meeting"
        )
    
    if room:
        InventoryItem.objects.create(name="Ceiling Fan", category="Electronics", room=room, quantity=1, status='GOOD')
        InventoryItem.objects.create(name="Study Table", category="Furniture", room=room, quantity=2, status='GOOD')
        InventoryItem.objects.create(name="LED Bulb", category="Electronics", room=room, quantity=2, status='REPAIR')

    print("Advanced sample data created.")

if __name__ == "__main__":
    populate_advanced()

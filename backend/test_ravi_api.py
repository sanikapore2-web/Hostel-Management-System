import os
import django
from rest_framework.test import APIRequestFactory, force_authenticate
from core.views import DashboardAnalyticsView
from users.models import User

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

def check_ravi_dashboard():
    factory = APIRequestFactory()
    user = User.objects.get(username='ravi.patil')
    view = DashboardAnalyticsView.as_view()
    
    request = factory.get('/api/dashboard/')
    force_authenticate(request, user=user)
    response = view(request)
    
    print(f"Status Code: {response.status_code}")
    print(f"Response Data: {response.data}")

if __name__ == "__main__":
    check_ravi_dashboard()

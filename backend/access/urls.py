from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AccessLogViewSet, RuleViolationViewSet, SelfAttendanceView

router = DefaultRouter()
router.register(r'logs', AccessLogViewSet)
router.register(r'violations', RuleViolationViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('self-attendance/', SelfAttendanceView.as_view(), name='self-attendance'),
]

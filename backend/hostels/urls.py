from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import HostelViewSet, RoomViewSet, RoomAllocationViewSet

router = DefaultRouter()
router.register(r'hostels', HostelViewSet)
router.register(r'rooms', RoomViewSet)
router.register(r'allocations', RoomAllocationViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

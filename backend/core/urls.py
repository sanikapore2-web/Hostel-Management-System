from django.contrib import admin
from django.urls import path, include
from django.shortcuts import redirect
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework_simplejwt.views import TokenRefreshView
from users.custom_jwt_views import CustomTokenObtainPairView
from .views import DashboardAnalyticsView

urlpatterns = [
    path('', lambda request: redirect('api/docs/', permanent=False)),
    path('admin/', admin.site.urls),
    
    # Swagger docs
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    
    # Auth endpoints
    path('api/auth/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Include app URLs here
    path('api/users/', include('users.urls')),
    path('api/hostels/', include('hostels.urls')),
    path('api/access/', include('access.urls')),
    path('api/leaves/', include('leaves.urls')),
    path('api/fees/', include('fees.urls')),
    path('api/complaints/', include('complaints.urls')),
    path('api/notices/', include('notices.urls')),
    path('api/visitors/', include('visitors.urls')),
    path('api/inventory/', include('inventory.urls')),
    
    # Analytics / Dashboard
    path('api/dashboard/', DashboardAnalyticsView.as_view(), name='dashboard-analytics'),
]

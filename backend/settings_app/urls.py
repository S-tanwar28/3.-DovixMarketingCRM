from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserProfileViewSet, NotificationPreferenceViewSet

router = DefaultRouter()

router.register(
    r'profile',
    UserProfileViewSet,
    basename='profile'
)

router.register(
    r'preferences',
    NotificationPreferenceViewSet,
    basename='preferences'
)

urlpatterns = [
    path('', include(router.urls)),
]
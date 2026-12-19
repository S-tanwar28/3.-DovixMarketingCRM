
from django.shortcuts import render
from rest_framework import viewsets

from .models import UserProfile, NotificationPreference
from .serializers import (
    UserProfileSerializer,
    NotificationPreferenceSerializer
)


def settings_page(request):
    return render(request, 'settings.html')


class UserProfileViewSet(viewsets.ModelViewSet):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer


class NotificationPreferenceViewSet(viewsets.ModelViewSet):
    queryset = NotificationPreference.objects.all()
    serializer_class = NotificationPreferenceSerializer

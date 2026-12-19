from django.db import models

# Create your models here.
from django.db import models


class UserProfile(models.Model):
    name = models.CharField(max_length=255, default="Admin User")
    email = models.EmailField(default="admin@dovixcrm.com")
    phone = models.CharField(max_length=20, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class NotificationPreference(models.Model):
    email_notifications = models.BooleanField(default=True)
    task_notifications = models.BooleanField(default=True)
    campaign_notifications = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return "Notification Preferences"

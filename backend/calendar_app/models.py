
from django.db import models


class CalendarEvent(models.Model):

    EVENT_TYPE_CHOICES = [
        ('Meeting', 'Meeting'),
        ('Follow-up', 'Follow-up'),
        ('Call', 'Call'),
        ('Personal', 'Personal'),
        ('Other', 'Other'),
    ]

    title = models.CharField(max_length=255)
    date = models.DateField()
    time = models.TimeField()

    type = models.CharField(
        max_length=50,
        choices=EVENT_TYPE_CHOICES
    )

    description = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

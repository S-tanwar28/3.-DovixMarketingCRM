from django.db import models

# Create your models here.

from django.db import models


class Campaign(models.Model):

    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Completed', 'Completed'),
        ('Pending', 'Pending'),
    ]

    name = models.CharField(max_length=255)
    type = models.CharField(max_length=100)

    budget = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    start_date = models.DateField()
    end_date = models.DateField()

    status = models.CharField(
        max_length=50,
        choices=STATUS_CHOICES,
        default='Active'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

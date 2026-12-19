
from django.shortcuts import render
from rest_framework import viewsets

from .models import CalendarEvent
from .serializers import CalendarEventSerializer


def calendar_page(request):
    return render(request, 'calendar.html')


class CalendarEventViewSet(viewsets.ModelViewSet):
    queryset = CalendarEvent.objects.all().order_by('date', 'time')
    serializer_class = CalendarEventSerializer

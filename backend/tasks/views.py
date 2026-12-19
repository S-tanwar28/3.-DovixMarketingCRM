
from django.shortcuts import render
from rest_framework import viewsets

from .models import Task
from .serializers import TaskSerializer


def tasks_page(request):
    return render(request, 'tasks.html')


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all().order_by('-created_at')
    serializer_class = TaskSerializer

from django.shortcuts import render

# Create your views here.

from rest_framework import viewsets
from .models import Lead
from .serializers import LeadSerializer
def leads_page(request):
    return render(request, 'leads.html')

class LeadViewSet(viewsets.ModelViewSet):
    queryset = Lead.objects.all().order_by('-created_at')
    serializer_class = LeadSerializer


from django.shortcuts import render
from rest_framework import viewsets

from .models import Campaign
from .serializers import CampaignSerializer


def campaigns_page(request):
    return render(request, 'campaigns.html')


class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all().order_by('-created_at')
    serializer_class = CampaignSerializer

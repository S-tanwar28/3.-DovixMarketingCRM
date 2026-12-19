
from django.shortcuts import render

from rest_framework.decorators import api_view
from rest_framework.response import Response

from leads.models import Lead
from contacts.models import Contact
from tasks.models import Task
from campaigns.models import Campaign


def analytics_page(request):
    return render(request, 'analytics.html')


@api_view(['GET'])
def analytics_summary(request):

    leads = Lead.objects.all()
    contacts = Contact.objects.all()
    tasks = Task.objects.all()
    campaigns = Campaign.objects.all()

    total_leads = leads.count()
    total_contacts = contacts.count()

    converted_leads = leads.filter(
        status__in=['Converted', 'Won']
    ).count()

    conversion_rate = (
        round((converted_leads / total_leads) * 100, 1)
        if total_leads > 0 else 0
    )

    active_campaigns = campaigns.filter(
        status__iexact='Active'
    ).count()

    completed_campaigns = campaigns.filter(
        status__iexact='Completed'
    ).count()

    total_campaign_budget = sum(
        campaign.budget for campaign in campaigns
    )

    completed_tasks = tasks.filter(
        status__iexact='Completed'
    ).count()

    pending_tasks = tasks.exclude(
        status__iexact='Completed'
    ).count()

    lead_statuses = {}

    for lead in leads:
        status = lead.status or 'Unknown'
        lead_statuses[status] = lead_statuses.get(status, 0) + 1

    campaign_statuses = {}

    for campaign in campaigns:
        status = campaign.status or 'Unknown'
        campaign_statuses[status] = (
            campaign_statuses.get(status, 0) + 1
        )

    return Response({
        'total_leads': total_leads,
        'total_contacts': total_contacts,
        'active_campaigns': active_campaigns,
        'completed_campaigns': completed_campaigns,
        'completed_tasks': completed_tasks,
        'pending_tasks': pending_tasks,
        'converted_leads': converted_leads,
        'conversion_rate': conversion_rate,
        'total_campaign_budget': total_campaign_budget,
        'lead_statuses': lead_statuses,
        'campaign_statuses': campaign_statuses,
    })

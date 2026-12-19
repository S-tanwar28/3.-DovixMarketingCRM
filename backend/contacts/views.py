
from django.shortcuts import render
from rest_framework import viewsets

from .models import Contact
from .serializers import ContactSerializer


def contacts_page(request):
    return render(request, 'contacts.html')


class ContactViewSet(viewsets.ModelViewSet):
    queryset = Contact.objects.all().order_by('-created_at')
    serializer_class = ContactSerializer

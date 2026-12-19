
from django.contrib import admin
from django.urls import path, include

from .views import dashboard_page

from leads.views import leads_page
from contacts.views import contacts_page
from tasks.views import tasks_page
from campaigns.views import campaigns_page
from analytics.views import analytics_page
from calendar_app.views import calendar_page
from settings_app.views import settings_page


urlpatterns = [
    path('admin/', admin.site.urls),

    # Dashboard Page
    path('', dashboard_page, name='dashboard-page'),
    path('dashboard/', dashboard_page, name='dashboard'),

    # Frontend Pages
    path('leads/', leads_page, name='leads-page'),
    path('contacts/', contacts_page, name='contacts-page'),
    path('tasks/', tasks_page, name='tasks-page'),
    path('campaigns/', campaigns_page, name='campaigns-page'),
    path('analytics/', analytics_page, name='analytics-page'),
    path('calendar/', calendar_page, name='calendar-page'),
    path('settings/', settings_page, name='settings-page'),

    # API Routes
    path('api/', include('leads.urls')),
    path('api/', include('contacts.urls')),
    path('api/', include('tasks.urls')),
    path('api/', include('campaigns.urls')),
    path('api/analytics/', include('analytics.urls')),
    path('api/calendar/', include('calendar_app.urls')),
    path('api/settings/', include('settings_app.urls')),
]

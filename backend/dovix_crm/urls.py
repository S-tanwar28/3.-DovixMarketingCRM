
from django.contrib import admin
from django.urls import path, include
from django.contrib.auth.decorators import login_required

from .views import (
    landing_page,
    login_page,
    signup_page,
    logout_page,
    dashboard_page,
)

from leads.views import leads_page
from contacts.views import contacts_page
from tasks.views import tasks_page
from campaigns.views import campaigns_page
from analytics.views import analytics_page
from calendar_app.views import calendar_page
from settings_app.views import settings_page


urlpatterns = [
    path('admin/', admin.site.urls),

    # Public Website Pages
    path('', landing_page, name='landing-page'),
    path('login/', login_page, name='login'),
    path('signup/', signup_page, name='signup'),
    path('logout/', logout_page, name='logout'),

    # Protected CRM Pages
    path('dashboard/', dashboard_page, name='dashboard'),
    path('leads/', login_required(leads_page, login_url='login'), name='leads-page'),
    path('contacts/', login_required(contacts_page, login_url='login'), name='contacts-page'),
    path('tasks/', login_required(tasks_page, login_url='login'), name='tasks-page'),
    path('campaigns/', login_required(campaigns_page, login_url='login'), name='campaigns-page'),
    path('analytics/', login_required(analytics_page, login_url='login'), name='analytics-page'),
    path('calendar/', login_required(calendar_page, login_url='login'), name='calendar-page'),
    path('settings/', login_required(settings_page, login_url='login'), name='settings-page'),

    # API Routes
    path('api/', include('leads.urls')),
    path('api/', include('contacts.urls')),
    path('api/', include('tasks.urls')),
    path('api/', include('campaigns.urls')),
    path('api/analytics/', include('analytics.urls')),
    path('api/calendar/', include('calendar_app.urls')),
    path('api/settings/', include('settings_app.urls')),
]

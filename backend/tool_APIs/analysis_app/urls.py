# analysis_app/urls.py
from django.urls import path
from . import views

app_name = 'analysis'

urlpatterns = [
    # Dataset Analysis - main endpoint
    path('dataset-analysis/', views.dataset_analysis, name='dataset_analysis'),
    path('analyzer/', views.home_page, name='analyze'),
    path('ai-assistant/', views.agentic_LLM, name='ai_assistant'),

    # User Profile
    path('profile/', views.user_profile, name='user_profile'),

    # Analysis History - retrieve past analyses
    path('history/', views.analysis_history, name='analysis_history'),
    path('detail/<uuid:analysis_id>/',
         views.analysis_detail, name='analysis_detail'),
]

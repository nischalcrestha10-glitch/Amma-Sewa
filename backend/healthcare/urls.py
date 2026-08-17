from django.urls import path

from . import views


urlpatterns = [
    path('dashboard/mother/', views.mother_dashboard_view),
    path('dashboard/fchv/', views.fchv_dashboard_view),
    path('dashboard/health-post/', views.healthpost_dashboard_view),
    path('health-posts/', views.health_posts_view),
    path('staff/fchv-access/', views.staff_fchv_access_view),
    path('anc/', views.anc_view),
    path('anc/upcoming/', views.upcoming_anc_view),
    path('anc/history/', views.anc_history_view),
    path('anc/<int:pk>/', views.anc_detail_view),
    path('fchv/mothers/', views.fchv_mothers_view),
    path('followups/', views.followups_view),
    path('followups/<int:pk>/', views.followup_detail_view),
    path('resources/', views.resources_view),
    path('resources/<int:pk>/', views.resource_detail_view),
]

from django.urls import path

from . import views


urlpatterns = [
    path('profile/', views.profile_view),
    path('profile/update/', views.profile_update_view),
    path('pregnancy/', views.pregnancy_view),
    path('pregnancy/update/', views.pregnancy_update_view),
    path('checkins/', views.checkins_view),
    path('checkins/today/', views.today_checkin_view),
    path('checkins/history/', views.checkin_history_view),
    path('checkins/<int:pk>/', views.checkin_detail_view),
]

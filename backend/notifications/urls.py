from django.urls import path

from . import views


urlpatterns = [
    path('', views.notifications_view),
    path('<int:pk>/', views.notification_detail_view),
    path('<int:pk>/read/', views.notification_read_view),
    path('sos/', views.sos_view),
    path('sos/active/', views.active_sos_view),
    path('sos/<int:pk>/', views.sos_detail_view),
    path('sos/<int:pk>/acknowledge/', views.acknowledge_sos_view),
    path('sos/<int:pk>/resolve/', views.resolve_sos_view),
]

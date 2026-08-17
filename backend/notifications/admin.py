from django.contrib import admin

from .models import EmergencyAlert, Notification


@admin.register(EmergencyAlert)
class EmergencyAlertAdmin(admin.ModelAdmin):
    list_display = ('mother', 'fchv', 'health_post', 'status', 'created_at', 'resolved_at')
    list_filter = ('status', 'health_post', 'created_at', 'resolved_at')
    search_fields = ('mother__first_name', 'mother__last_name', 'message', 'health_post__name')
    ordering = ('-created_at',)

    @admin.display(description='Mother')
    def mother(self, obj):
        return obj.mother.get_full_name() or obj.mother.username

    @admin.display(description='FCHV')
    def fchv(self, obj):
        return obj.fchv.get_full_name() if obj.fchv else '-'


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'notification_type', 'is_read', 'created_at')
    list_filter = ('notification_type', 'is_read', 'created_at')
    search_fields = ('user__first_name', 'user__last_name', 'title', 'message')
    ordering = ('-created_at',)

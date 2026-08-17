from django.conf import settings
from django.db import models


class EmergencyAlert(models.Model):
    STATUS_ACTIVE = 'Active'
    STATUS_ACKNOWLEDGED = 'Acknowledged'
    STATUS_RESOLVED = 'Resolved'
    STATUS_CANCELLED = 'Cancelled'

    STATUS_CHOICES = [
        (STATUS_ACTIVE, 'Active'),
        (STATUS_ACKNOWLEDGED, 'Acknowledged'),
        (STATUS_RESOLVED, 'Resolved'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    mother = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='emergency_alerts')
    fchv = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='fchv_emergency_alerts',
    )
    health_post = models.ForeignKey(
        'healthcare.HealthPost',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='emergency_alerts',
    )
    message = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'SOS - {self.mother.get_full_name()} - {self.status}'


class Notification(models.Model):
    TYPE_ANC = 'ANC Reminder'
    TYPE_CHECKIN = 'Health Check-in'
    TYPE_FOLLOWUP = 'Follow-up'
    TYPE_SOS = 'SOS'
    TYPE_SYSTEM = 'System'

    TYPE_CHOICES = [
        (TYPE_ANC, 'ANC Reminder'),
        (TYPE_CHECKIN, 'Health Check-in'),
        (TYPE_FOLLOWUP, 'Follow-up'),
        (TYPE_SOS, 'SOS'),
        (TYPE_SYSTEM, 'System'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=120)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

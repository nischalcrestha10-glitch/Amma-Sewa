from datetime import date

from django.conf import settings
from django.db import models


class MotherProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='mother_profile')
    date_of_birth = models.DateField(null=True, blank=True)
    pregnancy_start_date = models.DateField(null=True, blank=True)
    expected_delivery_date = models.DateField(null=True, blank=True)
    blood_group = models.CharField(max_length=5, blank=True)
    emergency_contact = models.CharField(max_length=20, blank=True)
    assigned_fchv = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_mother_profiles',
    )
    health_post = models.ForeignKey(
        'healthcare.HealthPost',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mother_profiles',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def current_week(self):
        if not self.pregnancy_start_date:
            return None
        days = (date.today() - self.pregnancy_start_date).days
        return max(1, min(40, (days // 7) + 1))

    def __str__(self):
        return self.user.get_full_name() or self.user.username


class HealthCheckIn(models.Model):
    RISK_NORMAL = 'Normal'
    RISK_ATTENTION = 'Needs Attention'
    RISK_URGENT = 'Urgent'

    RISK_CHOICES = [
        (RISK_NORMAL, 'Normal'),
        (RISK_ATTENTION, 'Needs Attention'),
        (RISK_URGENT, 'Urgent'),
    ]

    mother = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='health_checkins')
    date = models.DateField()
    mood = models.CharField(max_length=50)
    temperature = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True)
    has_headache = models.BooleanField(default=False)
    has_bleeding = models.BooleanField(default=False)
    has_abdominal_pain = models.BooleanField(default=False)
    has_swelling = models.BooleanField(default=False)
    has_vomiting = models.BooleanField(default=False)
    has_dizziness = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    risk_level = models.CharField(max_length=20, choices=RISK_CHOICES, default=RISK_NORMAL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']
        unique_together = ('mother', 'date')

    def calculate_risk_level(self):
        if self.has_bleeding or self.has_abdominal_pain or self.has_dizziness:
            return self.RISK_URGENT
        if self.has_headache or self.has_swelling or self.has_vomiting:
            return self.RISK_ATTENTION
        if self.temperature and self.temperature >= 38:
            return self.RISK_ATTENTION
        return self.RISK_NORMAL

    def save(self, *args, **kwargs):
        self.risk_level = self.calculate_risk_level()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.mother.get_full_name()} - {self.date} - {self.risk_level}'

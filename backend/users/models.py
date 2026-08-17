from django.conf import settings
from django.db import models


class UserProfile(models.Model):
    ROLE_MOTHER = 'Mother'
    ROLE_FCHV = 'FCHV'
    ROLE_STAFF = 'Health Post Staff'

    ROLE_CHOICES = [
        (ROLE_MOTHER, 'Mother'),
        (ROLE_FCHV, 'FCHV Volunteer'),
        (ROLE_STAFF, 'Health Post Staff'),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=30, choices=ROLE_CHOICES)
    phone = models.CharField(max_length=20, blank=True)
    address = models.CharField(max_length=255, blank=True)
    health_post = models.ForeignKey(
        'healthcare.HealthPost',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='staff_profiles',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user.get_full_name() or self.user.username} - {self.role}'

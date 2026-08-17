from django.conf import settings
from django.db import models


class HealthPost(models.Model):
    name = models.CharField(max_length=150)
    location = models.CharField(max_length=255)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class ANCVisit(models.Model):
    STATUS_SCHEDULED = 'Scheduled'
    STATUS_COMPLETED = 'Completed'
    STATUS_MISSED = 'Missed'
    STATUS_CANCELLED = 'Cancelled'

    STATUS_CHOICES = [
        (STATUS_SCHEDULED, 'Scheduled'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_MISSED, 'Missed'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    mother = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='anc_visits')
    health_post = models.ForeignKey(HealthPost, on_delete=models.CASCADE, related_name='anc_visits')
    appointment_date = models.DateField()
    visit_number = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_SCHEDULED)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['appointment_date']

    def __str__(self):
        return f'ANC {self.visit_number} - {self.mother.get_full_name()}'


class FollowUp(models.Model):
    STATUS_PENDING = 'Pending'
    STATUS_COMPLETED = 'Completed'
    STATUS_ATTENTION = 'Needs Attention'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_ATTENTION, 'Needs Attention'),
    ]

    mother = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='followups')
    fchv = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='fchv_followups')
    date = models.DateField()
    follow_up_type = models.CharField(max_length=100)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f'{self.follow_up_type} - {self.mother.get_full_name()}'


class HealthResource(models.Model):
    CATEGORY_CHOICES = [
        ('Pregnancy', 'Pregnancy'),
        ('Nutrition', 'Nutrition'),
        ('ANC', 'ANC'),
        ('Warning Signs', 'Warning Signs'),
        ('Birth Preparation', 'Birth Preparation'),
        ('Newborn Care', 'Newborn Care'),
        ('Postnatal Care', 'Postnatal Care'),
    ]

    title = models.CharField(max_length=150)
    description = models.CharField(max_length=255)
    content = models.TextField()
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES)
    image = models.ImageField(upload_to='resources/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['category', 'title']

    def __str__(self):
        return self.title

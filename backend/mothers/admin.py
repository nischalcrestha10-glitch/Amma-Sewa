from django.contrib import admin

from .models import HealthCheckIn, MotherProfile


@admin.register(MotherProfile)
class MotherProfileAdmin(admin.ModelAdmin):
    list_display = ('mother', 'pregnancy_week', 'expected_delivery_date', 'assigned_fchv', 'health_post', 'created_at')
    list_filter = ('health_post', 'assigned_fchv', 'created_at')
    search_fields = ('user__first_name', 'user__last_name', 'user__email', 'emergency_contact', 'blood_group')
    ordering = ('-created_at',)

    @admin.display(description='Mother')
    def mother(self, obj):
        return obj.user.get_full_name() or obj.user.username

    @admin.display(description='Pregnancy Week')
    def pregnancy_week(self, obj):
        return obj.current_week or '-'


@admin.register(HealthCheckIn)
class HealthCheckInAdmin(admin.ModelAdmin):
    list_display = ('mother', 'date', 'risk_level', 'warning_signs', 'created_at')
    list_filter = (
        'risk_level',
        'date',
        'has_headache',
        'has_bleeding',
        'has_abdominal_pain',
        'has_swelling',
        'has_vomiting',
        'has_dizziness',
    )
    search_fields = ('mother__first_name', 'mother__last_name', 'mother__email', 'notes')
    ordering = ('-date', '-created_at')

    @admin.display(description='Mother')
    def mother(self, obj):
        return obj.mother.get_full_name() or obj.mother.username

    @admin.display(description='Warning Signs')
    def warning_signs(self, obj):
        signs = []
        if obj.has_headache:
            signs.append('Headache')
        if obj.has_bleeding:
            signs.append('Bleeding')
        if obj.has_abdominal_pain:
            signs.append('Abdominal pain')
        if obj.has_swelling:
            signs.append('Swelling')
        if obj.has_vomiting:
            signs.append('Vomiting')
        if obj.has_dizziness:
            signs.append('Dizziness')
        return ', '.join(signs) or 'None'

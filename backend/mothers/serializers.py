from django.utils import timezone
from rest_framework import serializers

from healthcare.models import ANCVisit
from .models import HealthCheckIn, MotherProfile


class MotherProfileSerializer(serializers.ModelSerializer):
    mother_name = serializers.CharField(source='user.get_full_name', read_only=True)
    phone = serializers.CharField(source='user.profile.phone', read_only=True)
    address = serializers.CharField(source='user.profile.address', read_only=True)
    current_week = serializers.IntegerField(read_only=True)
    assigned_fchv_name = serializers.CharField(source='assigned_fchv.get_full_name', read_only=True)
    health_post_name = serializers.CharField(source='health_post.name', read_only=True)

    class Meta:
        model = MotherProfile
        fields = [
            'id',
            'mother_name',
            'phone',
            'address',
            'date_of_birth',
            'pregnancy_start_date',
            'expected_delivery_date',
            'current_week',
            'blood_group',
            'emergency_contact',
            'assigned_fchv',
            'assigned_fchv_name',
            'health_post',
            'health_post_name',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'mother_name', 'current_week', 'created_at', 'updated_at']


class PregnancySerializer(MotherProfileSerializer):
    upcoming_anc = serializers.SerializerMethodField()
    weeks_remaining = serializers.SerializerMethodField()

    class Meta(MotherProfileSerializer.Meta):
        fields = MotherProfileSerializer.Meta.fields + ['upcoming_anc', 'weeks_remaining']

    def get_upcoming_anc(self, obj):
        visit = ANCVisit.objects.filter(
            mother=obj.user,
            appointment_date__gte=timezone.localdate(),
            status=ANCVisit.STATUS_SCHEDULED,
        ).order_by('appointment_date').first()
        if not visit:
            return None
        return {
            'id': visit.id,
            'health_post': visit.health_post.name,
            'appointment_date': visit.appointment_date,
            'status': visit.status,
        }

    def get_weeks_remaining(self, obj):
        if not obj.current_week:
            return None
        return max(0, 40 - obj.current_week)


class HealthCheckInSerializer(serializers.ModelSerializer):
    mother_name = serializers.CharField(source='mother.get_full_name', read_only=True)
    safety_note = serializers.SerializerMethodField()

    class Meta:
        model = HealthCheckIn
        fields = [
            'id',
            'mother',
            'mother_name',
            'date',
            'mood',
            'temperature',
            'has_headache',
            'has_bleeding',
            'has_abdominal_pain',
            'has_swelling',
            'has_vomiting',
            'has_dizziness',
            'notes',
            'risk_level',
            'safety_note',
            'created_at',
        ]
        read_only_fields = ['id', 'mother', 'mother_name', 'risk_level', 'safety_note', 'created_at']

    def get_safety_note(self, obj):
        return 'This is a monitoring flag, not a medical diagnosis. Contact a health worker or seek professional care if needed.'

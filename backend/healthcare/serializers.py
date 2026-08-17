from django.utils import timezone
from django.contrib.auth.models import User
from rest_framework import serializers

from mothers.models import HealthCheckIn, MotherProfile
from notifications.models import EmergencyAlert
from users.models import UserProfile
from .models import ANCVisit, FollowUp, HealthPost, HealthResource


class HealthPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = HealthPost
        fields = ['id', 'name', 'location', 'phone', 'email', 'created_at']


class ANCVisitSerializer(serializers.ModelSerializer):
    mother_name = serializers.CharField(source='mother.get_full_name', read_only=True)
    health_post_name = serializers.CharField(source='health_post.name', read_only=True)

    class Meta:
        model = ANCVisit
        fields = [
            'id',
            'mother',
            'mother_name',
            'health_post',
            'health_post_name',
            'appointment_date',
            'visit_number',
            'status',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'mother_name', 'health_post_name', 'created_at', 'updated_at']


class FollowUpSerializer(serializers.ModelSerializer):
    mother_name = serializers.CharField(source='mother.get_full_name', read_only=True)
    fchv_name = serializers.CharField(source='fchv.get_full_name', read_only=True)

    class Meta:
        model = FollowUp
        fields = [
            'id',
            'mother',
            'mother_name',
            'fchv',
            'fchv_name',
            'date',
            'follow_up_type',
            'notes',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'fchv', 'fchv_name', 'created_at']


class FCHVMotherSummarySerializer(serializers.ModelSerializer):
    mother_name = serializers.CharField(source='user.get_full_name', read_only=True)
    phone = serializers.CharField(source='user.profile.phone', read_only=True)
    address = serializers.CharField(source='user.profile.address', read_only=True)
    pregnancy_week = serializers.IntegerField(source='current_week', read_only=True)
    emergency_contact = serializers.CharField(read_only=True)
    health_post_name = serializers.CharField(source='health_post.name', read_only=True)
    last_check_in = serializers.SerializerMethodField()
    risk_level = serializers.SerializerMethodField()
    upcoming_anc = serializers.SerializerMethodField()
    follow_up_status = serializers.SerializerMethodField()

    class Meta:
        model = MotherProfile
        fields = [
            'id',
            'user',
            'mother_name',
            'phone',
            'address',
            'pregnancy_week',
            'emergency_contact',
            'health_post_name',
            'last_check_in',
            'risk_level',
            'upcoming_anc',
            'follow_up_status',
        ]

    def get_last_check_in(self, obj):
        check = HealthCheckIn.objects.filter(mother=obj.user).first()
        return check.date if check else None

    def get_risk_level(self, obj):
        check = HealthCheckIn.objects.filter(mother=obj.user).first()
        return check.risk_level if check else 'No check-in'

    def get_upcoming_anc(self, obj):
        visit = ANCVisit.objects.filter(
            mother=obj.user,
            appointment_date__gte=timezone.localdate(),
            status=ANCVisit.STATUS_SCHEDULED,
        ).first()
        return visit.appointment_date if visit else None

    def get_follow_up_status(self, obj):
        followup = FollowUp.objects.filter(mother=obj.user).first()
        return followup.status if followup else 'Pending'


class FCHVAccessUserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source='get_full_name', read_only=True)
    phone = serializers.CharField(source='profile.phone', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'full_name', 'email', 'phone']


class StaffMotherAssignmentSerializer(serializers.ModelSerializer):
    mother_user = serializers.IntegerField(source='user.id', read_only=True)
    mother_name = serializers.CharField(source='user.get_full_name', read_only=True)
    phone = serializers.CharField(source='user.profile.phone', read_only=True)
    address = serializers.CharField(source='user.profile.address', read_only=True)
    assigned_fchv_name = serializers.CharField(source='assigned_fchv.get_full_name', read_only=True)
    health_post_name = serializers.CharField(source='health_post.name', read_only=True)
    pregnancy_week = serializers.IntegerField(source='current_week', read_only=True)

    class Meta:
        model = MotherProfile
        fields = [
            'id',
            'mother_user',
            'mother_name',
            'phone',
            'address',
            'pregnancy_week',
            'health_post',
            'health_post_name',
            'assigned_fchv',
            'assigned_fchv_name',
        ]


class StaffMotherAssignmentUpdateSerializer(serializers.Serializer):
    mother_profile = serializers.PrimaryKeyRelatedField(queryset=MotherProfile.objects.all())
    assigned_fchv = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(profile__role=UserProfile.ROLE_FCHV),
        allow_null=True,
        required=False,
    )


class HealthResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = HealthResource
        fields = ['id', 'title', 'description', 'content', 'category', 'image', 'created_at']

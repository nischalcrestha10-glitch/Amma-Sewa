from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from mothers.models import HealthCheckIn, MotherProfile
from notifications.models import EmergencyAlert
from users.models import UserProfile
from users.permissions import has_role
from .models import ANCVisit, FollowUp, HealthPost, HealthResource
from .serializers import (
    ANCVisitSerializer,
    FCHVAccessUserSerializer,
    FCHVMotherSummarySerializer,
    FollowUpSerializer,
    HealthPostSerializer,
    HealthResourceSerializer,
    StaffMotherAssignmentSerializer,
    StaffMotherAssignmentUpdateSerializer,
)


def scoped_anc_queryset(user):
    if has_role(user, UserProfile.ROLE_MOTHER):
        return ANCVisit.objects.filter(mother=user)
    if has_role(user, UserProfile.ROLE_FCHV):
        return ANCVisit.objects.filter(mother__mother_profile__assigned_fchv=user)
    if has_role(user, UserProfile.ROLE_STAFF):
        if user.profile.health_post:
            return ANCVisit.objects.filter(health_post=user.profile.health_post)
        return ANCVisit.objects.all()
    return ANCVisit.objects.none()


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def anc_view(request):
    if request.method == 'GET':
        return Response(ANCVisitSerializer(scoped_anc_queryset(request.user), many=True).data)

    if has_role(request.user, UserProfile.ROLE_MOTHER):
        payload = request.data.copy()
        payload['mother'] = request.user.id
    elif has_role(request.user, UserProfile.ROLE_STAFF):
        payload = request.data.copy()
    else:
        return Response({'detail': 'Only mothers or health post staff can create ANC visits.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = ANCVisitSerializer(data=payload)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def anc_detail_view(request, pk):
    try:
        visit = scoped_anc_queryset(request.user).get(pk=pk)
    except ANCVisit.DoesNotExist:
        return Response({'detail': 'ANC visit not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ANCVisitSerializer(visit).data)
    if request.method == 'DELETE':
        if not has_role(request.user, UserProfile.ROLE_STAFF):
            return Response({'detail': 'Only health post staff can delete ANC visits.'}, status=status.HTTP_403_FORBIDDEN)
        visit.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = ANCVisitSerializer(visit, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def upcoming_anc_view(request):
    visits = scoped_anc_queryset(request.user).filter(
        appointment_date__gte=timezone.localdate(),
        status=ANCVisit.STATUS_SCHEDULED,
    )
    return Response(ANCVisitSerializer(visits, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def anc_history_view(request):
    visits = scoped_anc_queryset(request.user).exclude(status=ANCVisit.STATUS_SCHEDULED)
    return Response(ANCVisitSerializer(visits, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def fchv_mothers_view(request):
    if not has_role(request.user, UserProfile.ROLE_FCHV):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    mothers = MotherProfile.objects.filter(assigned_fchv=request.user)
    return Response(FCHVMotherSummarySerializer(mothers, many=True).data)


def staff_mother_assignment_queryset(user):
    if has_role(user, UserProfile.ROLE_STAFF) and user.profile.health_post:
        return MotherProfile.objects.filter(Q(health_post=user.profile.health_post) | Q(health_post__isnull=True))
    if has_role(user, UserProfile.ROLE_STAFF):
        return MotherProfile.objects.all()
    return MotherProfile.objects.none()


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def staff_fchv_access_view(request):
    if not has_role(request.user, UserProfile.ROLE_STAFF):
        return Response({'detail': 'Only health post staff can manage FCHV access.'}, status=status.HTTP_403_FORBIDDEN)

    mothers = staff_mother_assignment_queryset(request.user)

    if request.method == 'GET':
        fchvs = UserProfile.objects.filter(role=UserProfile.ROLE_FCHV).select_related('user')
        return Response({
            'mothers': StaffMotherAssignmentSerializer(mothers, many=True).data,
            'fchvs': FCHVAccessUserSerializer([profile.user for profile in fchvs], many=True).data,
        })

    serializer = StaffMotherAssignmentUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    mother_profile = serializer.validated_data['mother_profile']

    if not mothers.filter(pk=mother_profile.pk).exists():
        return Response({'detail': 'This mother is outside your health post access.'}, status=status.HTTP_403_FORBIDDEN)

    mother_profile.assigned_fchv = serializer.validated_data.get('assigned_fchv')
    if request.user.profile.health_post and not mother_profile.health_post:
        mother_profile.health_post = request.user.profile.health_post
        mother_profile.save(update_fields=['assigned_fchv', 'health_post', 'updated_at'])
    else:
        mother_profile.save(update_fields=['assigned_fchv', 'updated_at'])
    return Response(StaffMotherAssignmentSerializer(mother_profile).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def followups_view(request):
    if request.method == 'GET':
        if has_role(request.user, UserProfile.ROLE_FCHV):
            followups = FollowUp.objects.filter(fchv=request.user)
        elif has_role(request.user, UserProfile.ROLE_MOTHER):
            followups = FollowUp.objects.filter(mother=request.user)
        elif has_role(request.user, UserProfile.ROLE_STAFF):
            followups = FollowUp.objects.all()
        else:
            return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        return Response(FollowUpSerializer(followups, many=True).data)

    if not has_role(request.user, UserProfile.ROLE_FCHV):
        return Response({'detail': 'Only FCHV users can create follow-ups.'}, status=status.HTTP_403_FORBIDDEN)
    serializer = FollowUpSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    mother = serializer.validated_data['mother']
    if mother.mother_profile.assigned_fchv != request.user:
        return Response({'detail': 'This mother is not assigned to you.'}, status=status.HTTP_403_FORBIDDEN)
    serializer.save(fchv=request.user)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def followup_detail_view(request, pk):
    try:
        followup = FollowUp.objects.get(pk=pk)
    except FollowUp.DoesNotExist:
        return Response({'detail': 'Follow-up not found.'}, status=status.HTTP_404_NOT_FOUND)

    if has_role(request.user, UserProfile.ROLE_FCHV) and followup.fchv != request.user:
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    if has_role(request.user, UserProfile.ROLE_MOTHER) and followup.mother != request.user:
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        return Response(FollowUpSerializer(followup).data)
    if request.method == 'DELETE':
        if not has_role(request.user, UserProfile.ROLE_FCHV, UserProfile.ROLE_STAFF):
            return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        followup.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = FollowUpSerializer(followup, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def resources_view(request):
    return Response(HealthResourceSerializer(HealthResource.objects.all(), many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def resource_detail_view(request, pk):
    try:
        resource = HealthResource.objects.get(pk=pk)
    except HealthResource.DoesNotExist:
        return Response({'detail': 'Resource not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(HealthResourceSerializer(resource).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mother_dashboard_view(request):
    if not has_role(request.user, UserProfile.ROLE_MOTHER):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    profile, _ = MotherProfile.objects.get_or_create(user=request.user)
    latest = HealthCheckIn.objects.filter(mother=request.user).first()
    upcoming = ANCVisit.objects.filter(mother=request.user, appointment_date__gte=timezone.localdate()).first()
    return Response({
        'mother_name': request.user.get_full_name(),
        'pregnancy_week': profile.current_week,
        'pregnancy_progress': round(((profile.current_week or 0) / 40) * 100),
        'health_status': latest.risk_level if latest else 'No check-in yet',
        'today_checkin': HealthCheckIn.objects.filter(mother=request.user, date=timezone.localdate()).exists(),
        'next_anc': ANCVisitSerializer(upcoming).data if upcoming else None,
        'assigned_fchv': profile.assigned_fchv.get_full_name() if profile.assigned_fchv else 'Unassigned',
        'active_sos': EmergencyAlert.objects.filter(mother=request.user, status=EmergencyAlert.STATUS_ACTIVE).count(),
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def fchv_dashboard_view(request):
    if not has_role(request.user, UserProfile.ROLE_FCHV):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    mothers = MotherProfile.objects.filter(assigned_fchv=request.user)
    today = timezone.localdate()
    return Response({
        'fchv_name': request.user.get_full_name(),
        'assigned_mothers': mothers.count(),
        'todays_followups': FollowUp.objects.filter(fchv=request.user, date=today).count(),
        'needs_attention': HealthCheckIn.objects.filter(mother__mother_profile__assigned_fchv=request.user, risk_level='Needs Attention').count(),
        'active_sos': EmergencyAlert.objects.filter(fchv=request.user, status=EmergencyAlert.STATUS_ACTIVE).count(),
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def healthpost_dashboard_view(request):
    if not has_role(request.user, UserProfile.ROLE_STAFF):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    mothers = MotherProfile.objects.all()
    today = timezone.localdate()
    urgent_checks = HealthCheckIn.objects.filter(risk_level='Urgent')
    active_sos = EmergencyAlert.objects.filter(status=EmergencyAlert.STATUS_ACTIVE)
    return Response({
        'registered_mothers': mothers.count(),
        'active_pregnancies': mothers.filter(pregnancy_start_date__isnull=False).count(),
        'upcoming_anc_visits': ANCVisit.objects.filter(appointment_date__gte=today, status=ANCVisit.STATUS_SCHEDULED).count(),
        'pending_followups': FollowUp.objects.filter(status=FollowUp.STATUS_PENDING).count(),
        'urgent_cases': urgent_checks.count(),
        'active_sos': active_sos.count(),
        'recent_alerts': active_sos.values('id', 'message', 'status', 'created_at')[:5],
        'recent_checkins': urgent_checks.values('id', 'risk_level', 'date', 'mother__first_name', 'mother__last_name')[:5],
        'fchv_activity': FollowUp.objects.values('fchv__first_name', 'fchv__last_name').annotate(total=Count('id'))[:5],
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def health_posts_view(request):
    return Response(HealthPostSerializer(HealthPost.objects.all(), many=True).data)

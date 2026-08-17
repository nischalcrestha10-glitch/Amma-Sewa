from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from users.models import UserProfile
from users.permissions import has_role
from .models import EmergencyAlert, Notification
from .serializers import EmergencyAlertSerializer, NotificationSerializer


def can_view_alert(user, alert):
    if has_role(user, UserProfile.ROLE_MOTHER):
        return alert.mother == user
    if has_role(user, UserProfile.ROLE_FCHV):
        return alert.fchv == user
    if has_role(user, UserProfile.ROLE_STAFF):
        return not user.profile.health_post or alert.health_post == user.profile.health_post
    return False


def notify(user, title, message, notification_type):
    if user:
        Notification.objects.create(user=user, title=title, message=message, notification_type=notification_type)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notifications_view(request):
    return Response(NotificationSerializer(Notification.objects.filter(user=request.user), many=True).data)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def notification_detail_view(request, pk):
    try:
        notification = Notification.objects.get(pk=pk, user=request.user)
    except Notification.DoesNotExist:
        return Response({'detail': 'Notification not found.'}, status=status.HTTP_404_NOT_FOUND)
    if request.method == 'DELETE':
        notification.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    return Response(NotificationSerializer(notification).data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def notification_read_view(request, pk):
    try:
        notification = Notification.objects.get(pk=pk, user=request.user)
    except Notification.DoesNotExist:
        return Response({'detail': 'Notification not found.'}, status=status.HTTP_404_NOT_FOUND)
    notification.is_read = True
    notification.save(update_fields=['is_read'])
    return Response(NotificationSerializer(notification).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def sos_view(request):
    if request.method == 'GET':
        if has_role(request.user, UserProfile.ROLE_MOTHER):
            alerts = EmergencyAlert.objects.filter(mother=request.user)
        elif has_role(request.user, UserProfile.ROLE_FCHV):
            alerts = EmergencyAlert.objects.filter(fchv=request.user)
        elif has_role(request.user, UserProfile.ROLE_STAFF):
            alerts = EmergencyAlert.objects.filter(health_post=request.user.profile.health_post) if request.user.profile.health_post else EmergencyAlert.objects.all()
        else:
            return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        return Response(EmergencyAlertSerializer(alerts, many=True).data)

    if not has_role(request.user, UserProfile.ROLE_MOTHER):
        return Response({'detail': 'Only mothers can send SOS alerts.'}, status=status.HTTP_403_FORBIDDEN)
    active = EmergencyAlert.objects.filter(mother=request.user, status__in=[EmergencyAlert.STATUS_ACTIVE, EmergencyAlert.STATUS_ACKNOWLEDGED]).first()
    if active:
        return Response(EmergencyAlertSerializer(active).data)

    mother_profile = request.user.mother_profile
    alert = EmergencyAlert.objects.create(
        mother=request.user,
        fchv=mother_profile.assigned_fchv,
        health_post=mother_profile.health_post,
        message=request.data.get('message', 'Emergency alert requested by mother.'),
    )
    notify(request.user, 'SOS Alert Sent', 'Your assigned FCHV and Health Post have been notified.', Notification.TYPE_SOS)
    notify(alert.fchv, 'Emergency alert received', f'{request.user.get_full_name()} sent an SOS alert.', Notification.TYPE_SOS)
    staff = User.objects.filter(profile__role=UserProfile.ROLE_STAFF)
    if alert.health_post:
        staff = staff.filter(profile__health_post=alert.health_post)
    for staff_user in staff:
        notify(staff_user, 'Emergency alert received', f'{request.user.get_full_name()} sent an SOS alert.', Notification.TYPE_SOS)
    return Response(EmergencyAlertSerializer(alert).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def sos_detail_view(request, pk):
    try:
        alert = EmergencyAlert.objects.get(pk=pk)
    except EmergencyAlert.DoesNotExist:
        return Response({'detail': 'SOS alert not found.'}, status=status.HTTP_404_NOT_FOUND)
    if not can_view_alert(request.user, alert):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    if request.method == 'GET':
        return Response(EmergencyAlertSerializer(alert).data)
    if request.method == 'DELETE':
        if alert.mother != request.user:
            return Response({'detail': 'Only the mother who created this alert can cancel it.'}, status=status.HTTP_403_FORBIDDEN)
        alert.status = EmergencyAlert.STATUS_CANCELLED
        alert.save(update_fields=['status'])
        return Response(EmergencyAlertSerializer(alert).data)
    serializer = EmergencyAlertSerializer(alert, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def active_sos_view(request):
    if has_role(request.user, UserProfile.ROLE_MOTHER):
        alerts = EmergencyAlert.objects.filter(mother=request.user, status__in=[EmergencyAlert.STATUS_ACTIVE, EmergencyAlert.STATUS_ACKNOWLEDGED])
    elif has_role(request.user, UserProfile.ROLE_FCHV):
        alerts = EmergencyAlert.objects.filter(fchv=request.user, status__in=[EmergencyAlert.STATUS_ACTIVE, EmergencyAlert.STATUS_ACKNOWLEDGED])
    elif has_role(request.user, UserProfile.ROLE_STAFF):
        alerts = EmergencyAlert.objects.filter(status__in=[EmergencyAlert.STATUS_ACTIVE, EmergencyAlert.STATUS_ACKNOWLEDGED])
        if request.user.profile.health_post:
            alerts = alerts.filter(health_post=request.user.profile.health_post)
    else:
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    return Response(EmergencyAlertSerializer(alerts, many=True).data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def acknowledge_sos_view(request, pk):
    try:
        alert = EmergencyAlert.objects.get(pk=pk)
    except EmergencyAlert.DoesNotExist:
        return Response({'detail': 'SOS alert not found.'}, status=status.HTTP_404_NOT_FOUND)
    if not can_view_alert(request.user, alert) or has_role(request.user, UserProfile.ROLE_MOTHER):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    alert.status = EmergencyAlert.STATUS_ACKNOWLEDGED
    alert.save(update_fields=['status'])
    notify(alert.mother, 'SOS acknowledged', 'Your emergency alert has been acknowledged by your care team.', Notification.TYPE_SOS)
    return Response(EmergencyAlertSerializer(alert).data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def resolve_sos_view(request, pk):
    try:
        alert = EmergencyAlert.objects.get(pk=pk)
    except EmergencyAlert.DoesNotExist:
        return Response({'detail': 'SOS alert not found.'}, status=status.HTTP_404_NOT_FOUND)
    if not can_view_alert(request.user, alert) or has_role(request.user, UserProfile.ROLE_MOTHER):
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    alert.status = EmergencyAlert.STATUS_RESOLVED
    alert.resolved_at = timezone.now()
    alert.save(update_fields=['status', 'resolved_at'])
    notify(alert.mother, 'SOS resolved', 'Your emergency alert has been marked resolved by your care team.', Notification.TYPE_SOS)
    return Response(EmergencyAlertSerializer(alert).data)

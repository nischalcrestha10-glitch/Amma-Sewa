from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from users.models import UserProfile
from users.permissions import IsMother, has_role
from .models import HealthCheckIn, MotherProfile
from .serializers import HealthCheckInSerializer, MotherProfileSerializer, PregnancySerializer


def get_my_mother_profile(user):
    profile, _ = MotherProfile.objects.get_or_create(user=user)
    return profile


@api_view(['GET'])
@permission_classes([IsMother])
def profile_view(request):
    return Response(MotherProfileSerializer(get_my_mother_profile(request.user)).data)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsMother])
def profile_update_view(request):
    serializer = MotherProfileSerializer(
        get_my_mother_profile(request.user),
        data=request.data,
        partial=request.method == 'PATCH',
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsMother])
def pregnancy_view(request):
    return Response(PregnancySerializer(get_my_mother_profile(request.user)).data)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsMother])
def pregnancy_update_view(request):
    serializer = PregnancySerializer(
        get_my_mother_profile(request.user),
        data=request.data,
        partial=request.method == 'PATCH',
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def checkins_view(request):
    if request.method == 'GET':
        if has_role(request.user, UserProfile.ROLE_MOTHER):
            checks = HealthCheckIn.objects.filter(mother=request.user)
        elif has_role(request.user, UserProfile.ROLE_FCHV):
            checks = HealthCheckIn.objects.filter(mother__mother_profile__assigned_fchv=request.user)
        elif has_role(request.user, UserProfile.ROLE_STAFF):
            checks = HealthCheckIn.objects.all()
        else:
            return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        return Response(HealthCheckInSerializer(checks, many=True).data)

    if not has_role(request.user, UserProfile.ROLE_MOTHER):
        return Response({'detail': 'Only mothers can submit check-ins.'}, status=status.HTTP_403_FORBIDDEN)
    payload = request.data.copy()
    payload.setdefault('date', timezone.localdate())
    serializer = HealthCheckInSerializer(data=payload)
    serializer.is_valid(raise_exception=True)
    check, _ = HealthCheckIn.objects.update_or_create(
        mother=request.user,
        date=serializer.validated_data['date'],
        defaults={**serializer.validated_data, 'mother': request.user},
    )
    return Response(HealthCheckInSerializer(check).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsMother])
def today_checkin_view(request):
    check = HealthCheckIn.objects.filter(mother=request.user, date=timezone.localdate()).first()
    if not check:
        return Response({'detail': "Today's check-in has not been submitted."}, status=status.HTTP_404_NOT_FOUND)
    return Response(HealthCheckInSerializer(check).data)


@api_view(['GET'])
@permission_classes([IsMother])
def checkin_history_view(request):
    checks = HealthCheckIn.objects.filter(mother=request.user)
    return Response(HealthCheckInSerializer(checks, many=True).data)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def checkin_detail_view(request, pk):
    try:
        check = HealthCheckIn.objects.get(pk=pk)
    except HealthCheckIn.DoesNotExist:
        return Response({'detail': 'Check-in not found.'}, status=status.HTTP_404_NOT_FOUND)

    if has_role(request.user, UserProfile.ROLE_MOTHER) and check.mother != request.user:
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    if has_role(request.user, UserProfile.ROLE_FCHV) and check.mother.mother_profile.assigned_fchv != request.user:
        return Response({'detail': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        return Response(HealthCheckInSerializer(check).data)
    if request.method == 'DELETE':
        if not has_role(request.user, UserProfile.ROLE_STAFF):
            return Response({'detail': 'Only staff can delete check-ins.'}, status=status.HTTP_403_FORBIDDEN)
        check.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = HealthCheckInSerializer(check, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)

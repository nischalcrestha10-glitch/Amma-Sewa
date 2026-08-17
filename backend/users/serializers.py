from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from mothers.models import MotherProfile
from .models import UserProfile


class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source='get_full_name', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name']


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSummarySerializer(read_only=True)
    health_post_name = serializers.CharField(source='health_post.name', read_only=True)

    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'role', 'phone', 'address', 'health_post', 'health_post_name', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    address = serializers.CharField(max_length=255, required=False, allow_blank=True)

    def validate(self, attrs):
        attrs['email'] = attrs['email'].strip().lower()
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        if User.objects.filter(username=attrs['email']).exists():
            raise serializers.ValidationError({'email': 'A user with this email already exists.'})
        return attrs

    def create(self, validated_data):
        full_name = validated_data['full_name'].strip()
        names = full_name.split(' ', 1)
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=names[0],
            last_name=names[1] if len(names) > 1 else '',
        )
        UserProfile.objects.create(
            user=user,
            role=validated_data['role'],
            phone=validated_data.get('phone', ''),
            address=validated_data.get('address', ''),
        )
        if validated_data['role'] == UserProfile.ROLE_MOTHER:
            first_fchv = User.objects.filter(profile__role=UserProfile.ROLE_FCHV).first()
            MotherProfile.objects.create(user=user, assigned_fchv=first_fchv)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, required=False)

    def validate(self, attrs):
        email = attrs['email'].strip().lower()
        attrs['email'] = email
        user = authenticate(username=email, password=attrs['password'])
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if not hasattr(user, 'profile'):
            role = attrs.get('role')
            if not role:
                raise serializers.ValidationError({'role': 'Choose a portal before signing in.'})
            UserProfile.objects.create(
                user=user,
                role=role,
                phone='',
                address='',
            )
            if role == UserProfile.ROLE_MOTHER:
                first_fchv = User.objects.filter(profile__role=UserProfile.ROLE_FCHV).first()
                MotherProfile.objects.get_or_create(user=user, defaults={'assigned_fchv': first_fchv})
        attrs['user'] = user
        return attrs


def auth_payload(user):
    refresh = RefreshToken.for_user(user)
    profile = user.profile
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': {
            'id': user.id,
            'full_name': user.get_full_name() or user.username,
            'email': user.email,
            'role': profile.role,
            'phone': profile.phone,
            'address': profile.address,
        },
    }

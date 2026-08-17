from rest_framework import serializers

from .models import EmergencyAlert, Notification


class EmergencyAlertSerializer(serializers.ModelSerializer):
    mother_name = serializers.CharField(source='mother.get_full_name', read_only=True)
    fchv_name = serializers.CharField(source='fchv.get_full_name', read_only=True)
    health_post_name = serializers.CharField(source='health_post.name', read_only=True)

    class Meta:
        model = EmergencyAlert
        fields = [
            'id',
            'mother',
            'mother_name',
            'fchv',
            'fchv_name',
            'health_post',
            'health_post_name',
            'message',
            'status',
            'created_at',
            'resolved_at',
        ]
        read_only_fields = ['id', 'mother', 'mother_name', 'fchv', 'fchv_name', 'health_post', 'health_post_name', 'status', 'created_at', 'resolved_at']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'user', 'title', 'message', 'notification_type', 'is_read', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']

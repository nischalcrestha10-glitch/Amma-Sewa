from django.contrib import admin

from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'role', 'phone', 'address', 'health_post', 'created_at')
    list_filter = ('role', 'health_post', 'created_at')
    search_fields = ('user__first_name', 'user__last_name', 'user__email', 'phone', 'address')
    ordering = ('role', 'user__first_name')

    @admin.display(description='User')
    def name(self, obj):
        return obj.user.get_full_name() or obj.user.username

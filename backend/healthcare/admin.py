from django.contrib import admin

from .models import ANCVisit, FollowUp, HealthPost, HealthResource


@admin.register(HealthPost)
class HealthPostAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'phone', 'email', 'created_at')
    search_fields = ('name', 'location', 'phone', 'email')
    ordering = ('name',)


@admin.register(ANCVisit)
class ANCVisitAdmin(admin.ModelAdmin):
    list_display = ('mother', 'health_post', 'appointment_date', 'visit_number', 'status')
    list_filter = ('status', 'health_post', 'appointment_date')
    search_fields = ('mother__first_name', 'mother__last_name', 'mother__email', 'health_post__name', 'notes')
    ordering = ('appointment_date',)

    @admin.display(description='Mother')
    def mother(self, obj):
        return obj.mother.get_full_name() or obj.mother.username


@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    list_display = ('mother', 'fchv', 'date', 'follow_up_type', 'status', 'created_at')
    list_filter = ('status', 'follow_up_type', 'date')
    search_fields = ('mother__first_name', 'mother__last_name', 'fchv__first_name', 'fchv__last_name', 'notes')
    ordering = ('-date',)

    @admin.display(description='Mother')
    def mother(self, obj):
        return obj.mother.get_full_name() or obj.mother.username

    @admin.display(description='FCHV')
    def fchv(self, obj):
        return obj.fchv.get_full_name() or obj.fchv.username


@admin.register(HealthResource)
class HealthResourceAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'created_at')
    list_filter = ('category', 'created_at')
    search_fields = ('title', 'description', 'content')
    ordering = ('category', 'title')

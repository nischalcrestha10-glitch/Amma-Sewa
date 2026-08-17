from datetime import date, timedelta

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from healthcare.models import HealthPost
from mothers.models import MotherProfile
from users.models import UserProfile


DEMO_PASSWORD = 'pass1234'


class Command(BaseCommand):
    # Django shows this description when someone runs `python manage.py help seed_demo_users`.
    help = 'Create or reset local demo users for each Amma Sewa portal.'

    def handle(self, *args, **options):
        # Ensure the demo health post exists before linking staff or mothers to it.
        health_post, _ = HealthPost.objects.get_or_create(
            name='Trishuli Health Post',
            defaults={
                'location': 'Nuwakot',
                'phone': '9800000000',
                'email': 'trishuli@example.com',
            },
        )

        # Create or reset one demo FCHV account.
        fchv = self.upsert_user(
            email='fchv@test.com',
            full_name='Sita FCHV',
            role=UserProfile.ROLE_FCHV,
            phone='9800000001',
            health_post=None,
        )

        # Create or reset one demo staff account and attach it to the demo health post.
        staff = self.upsert_user(
            email='staff@test.com',
            full_name='Ram Staff',
            role=UserProfile.ROLE_STAFF,
            phone='9800000003',
            health_post=health_post,
        )

        # Create or reset one demo mother account.
        mother = self.upsert_user(
            email='mother@test.com',
            full_name='Maya Mother',
            role=UserProfile.ROLE_MOTHER,
            phone='9800000002',
            health_post=None,
        )

        # Give the mother a pregnancy profile assigned to the demo FCHV and health post.
        MotherProfile.objects.update_or_create(
            user=mother,
            defaults={
                'pregnancy_start_date': date.today() - timedelta(weeks=28),
                'expected_delivery_date': date.today() + timedelta(weeks=12),
                'assigned_fchv': fchv,
                'health_post': health_post,
            },
        )

        # Print the demo login details after the command finishes successfully.
        self.stdout.write(self.style.SUCCESS('Demo users are ready.'))
        self.stdout.write(f'Mother: mother@test.com / {DEMO_PASSWORD}')
        self.stdout.write(f'FCHV:   fchv@test.com / {DEMO_PASSWORD}')
        self.stdout.write(f'Staff:  staff@test.com / {DEMO_PASSWORD}')

    def upsert_user(self, email, full_name, role, phone, health_post):
        # Split the display name into the first and last name fields used by Django's User model.
        first_name, last_name = full_name.split(' ', 1)

        # Reuse the account if it already exists; otherwise create it with the given identity fields.
        user, _ = User.objects.get_or_create(
            username=email,
            defaults={
                'email': email,
                'first_name': first_name,
                'last_name': last_name,
            },
        )

        # Reset the core account fields every time so demo logins stay predictable.
        user.email = email
        user.first_name = first_name
        user.last_name = last_name
        user.is_active = True
        user.set_password(DEMO_PASSWORD)
        user.save()

        # Create or update the app-specific profile that stores role and healthcare assignment data.
        UserProfile.objects.update_or_create(
            user=user,
            defaults={
                'role': role,
                'phone': phone,
                'address': 'Nuwakot',
                'health_post': health_post,
            },
        )

        # Return the Django user so other demo objects can be linked to it.
        return user

from datetime import date, timedelta

from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase

from healthcare.models import ANCVisit, HealthPost
from mothers.models import HealthCheckIn, MotherProfile
from notifications.models import EmergencyAlert
from users.models import UserProfile


class JananiCareWorkflowTests(APITestCase):
    def setUp(self):
        self.health_post = HealthPost.objects.create(name='Trishuli Health Post', location='Nuwakot')
        self.fchv = User.objects.create_user(username='fchv@test.com', email='fchv@test.com', password='pass1234', first_name='Sita')
        UserProfile.objects.create(user=self.fchv, role=UserProfile.ROLE_FCHV, phone='9800000001')
        self.staff = User.objects.create_user(username='staff@test.com', email='staff@test.com', password='pass1234', first_name='Ram')
        UserProfile.objects.create(user=self.staff, role=UserProfile.ROLE_STAFF, health_post=self.health_post)

    def authenticate(self, user):
        response = self.client.post('/api/users/login/', {'email': user.email, 'password': 'pass1234'}, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        return response

    def create_mother(self):
        user = User.objects.create_user(username='mother@test.com', email='mother@test.com', password='pass1234', first_name='Maya')
        UserProfile.objects.create(user=user, role=UserProfile.ROLE_MOTHER, phone='9800000002')
        MotherProfile.objects.create(
            user=user,
            pregnancy_start_date=date.today() - timedelta(weeks=28),
            expected_delivery_date=date.today() + timedelta(weeks=12),
            assigned_fchv=self.fchv,
            health_post=self.health_post,
        )
        return user

    def test_user_registration_and_login(self):
        response = self.client.post('/api/users/register/', {
            'full_name': 'Asha Tamang',
            'email': 'asha@test.com',
            'password': 'pass1234',
            'confirm_password': 'pass1234',
            'role': UserProfile.ROLE_MOTHER,
            'phone': '9811111111',
            'address': 'Bidur',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertTrue(MotherProfile.objects.filter(user__email='asha@test.com').exists())

    def test_login_repairs_user_missing_profile(self):
        user = User.objects.create_user(
            username='missing-profile@test.com',
            email='missing-profile@test.com',
            password='pass1234',
            first_name='Missing',
        )

        response = self.client.post('/api/users/login/', {
            'email': user.email,
            'password': 'pass1234',
            'role': UserProfile.ROLE_MOTHER,
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['role'], UserProfile.ROLE_MOTHER)
        self.assertTrue(UserProfile.objects.filter(user=user, role=UserProfile.ROLE_MOTHER).exists())
        self.assertTrue(MotherProfile.objects.filter(user=user).exists())

    def test_mother_profile_and_urgent_checkin(self):
        mother = self.create_mother()
        self.authenticate(mother)
        profile = self.client.get('/api/mothers/profile/')
        self.assertEqual(profile.status_code, status.HTTP_200_OK)
        self.assertEqual(profile.data['current_week'], 29)

        checkin = self.client.post('/api/mothers/checkins/', {
            'date': str(date.today()),
            'mood': 'Worried',
            'has_bleeding': True,
            'temperature': '37.0',
        }, format='json')
        self.assertEqual(checkin.status_code, status.HTTP_201_CREATED)
        self.assertEqual(checkin.data['risk_level'], HealthCheckIn.RISK_URGENT)

    def test_anc_appointment_and_fchv_access(self):
        mother = self.create_mother()
        ANCVisit.objects.create(mother=mother, health_post=self.health_post, appointment_date=date.today() + timedelta(days=5), visit_number=2)
        self.authenticate(self.fchv)
        mothers = self.client.get('/api/healthcare/fchv/mothers/')
        self.assertEqual(mothers.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mothers.data), 1)
        upcoming = self.client.get('/api/healthcare/anc/upcoming/')
        self.assertEqual(upcoming.status_code, status.HTTP_200_OK)
        self.assertEqual(len(upcoming.data), 1)

    def test_sos_creation_and_staff_resolution(self):
        mother = self.create_mother()
        self.authenticate(mother)
        sos = self.client.post('/api/notifications/sos/', {'message': 'I need help.'}, format='json')
        self.assertEqual(sos.status_code, status.HTTP_201_CREATED)
        self.assertEqual(sos.data['status'], EmergencyAlert.STATUS_ACTIVE)

        self.authenticate(self.staff)
        resolved = self.client.patch(f"/api/notifications/sos/{sos.data['id']}/resolve/")
        self.assertEqual(resolved.status_code, status.HTTP_200_OK)
        self.assertEqual(resolved.data['status'], EmergencyAlert.STATUS_RESOLVED)

    def test_unauthorized_role_access(self):
        mother = self.create_mother()
        self.authenticate(mother)
        response = self.client.get('/api/healthcare/fchv/mothers/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_assign_mother_access_to_fchv(self):
        mother = self.create_mother()
        mother.mother_profile.assigned_fchv = None
        mother.mother_profile.health_post = None
        mother.mother_profile.save(update_fields=['assigned_fchv', 'health_post'])

        self.authenticate(self.fchv)
        before = self.client.get('/api/healthcare/fchv/mothers/')
        self.assertEqual(before.status_code, status.HTTP_200_OK)
        self.assertEqual(len(before.data), 0)

        self.authenticate(self.staff)
        access = self.client.get('/api/healthcare/staff/fchv-access/')
        self.assertEqual(access.status_code, status.HTTP_200_OK)
        self.assertEqual(len(access.data['mothers']), 1)
        self.assertEqual(len(access.data['fchvs']), 1)

        assigned = self.client.patch('/api/healthcare/staff/fchv-access/', {
            'mother_profile': mother.mother_profile.id,
            'assigned_fchv': self.fchv.id,
        }, format='json')
        self.assertEqual(assigned.status_code, status.HTTP_200_OK)
        self.assertEqual(assigned.data['assigned_fchv'], self.fchv.id)
        self.assertEqual(assigned.data['health_post'], self.health_post.id)

        self.authenticate(self.fchv)
        after = self.client.get('/api/healthcare/fchv/mothers/')
        self.assertEqual(after.status_code, status.HTTP_200_OK)
        self.assertEqual(len(after.data), 1)

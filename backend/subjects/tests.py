from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from departments.models import Department
from subjects.models import Subject, SubjectAssignment


User = get_user_model()


class SubjectAssignmentApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username='admin1',
            password='TestPass123!',
            role='ADMIN',
        )
        self.faculty = User.objects.create_user(
            username='faculty1',
            password='TestPass123!',
            role='FACULTY',
        )
        self.department = Department.objects.create(
            department_name='Computer Science and Engineering',
            department_code='CSE',
        )
        self.subject = Subject.objects.create(
            subject_code='CS301',
            subject_name='Operating Systems',
            year=3,
            semester=5,
            credits='3.0',
            subject_type='THEORY',
            department=self.department,
        )

    def test_admin_can_create_assignment_without_assigned_by_in_payload(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post('/api/subjects/assignments/', {
            'subject': self.subject.id,
            'faculty': self.faculty.id,
            'academic_year': '2026-2027',
            'semester': 5,
            'section': 'A',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        assignment = SubjectAssignment.objects.get(id=response.data['id'])
        self.assertEqual(assignment.assigned_by, self.admin)

    def test_faculty_cannot_access_assignment_listing(self):
        self.client.force_authenticate(user=self.faculty)

        response = self.client.get('/api/subjects/assignments/')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

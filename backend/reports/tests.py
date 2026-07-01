from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from departments.models import Department
from reports.models import OfficialReport
from subjects.models import Subject, SubjectAssignment


User = get_user_model()


class ReportsApiTests(APITestCase):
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
        self.other_faculty = User.objects.create_user(
            username='faculty2',
            password='TestPass123!',
            role='FACULTY',
        )
        self.department = Department.objects.create(
            department_name='Computer Science and Engineering',
            department_code='CSE',
        )
        self.subject = Subject.objects.create(
            subject_code='CS302',
            subject_name='Database Management Systems',
            year=3,
            semester=5,
            credits='3.0',
            subject_type='THEORY',
            department=self.department,
        )
        self.assignment = SubjectAssignment.objects.create(
            subject=self.subject,
            faculty=self.faculty,
            academic_year='2026-2027',
            semester=5,
            section='A',
            assigned_by=self.admin,
        )
        self.report = OfficialReport.objects.create(
            subject_assignment=self.assignment,
            exam_type='MID1',
            original_template_name='official_template.xlsx',
            generated_filename='report_test.xlsx',
            download_url='/api/reports/download/report_test.xlsx/',
            student_count=10,
        )

    def test_faculty_report_list_only_returns_own_reports(self):
        self.client.force_authenticate(user=self.faculty)

        response = self.client.get('/api/reports/my-reports/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.report.id)

    def test_faculty_cannot_access_global_reports_list(self):
        self.client.force_authenticate(user=self.faculty)

        response = self.client.get('/api/reports/list/')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_unassigned_faculty_cannot_download_other_faculty_report(self):
        self.client.force_authenticate(user=self.other_faculty)

        response = self.client.get(f'/api/reports/download/{self.report.generated_filename}/')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

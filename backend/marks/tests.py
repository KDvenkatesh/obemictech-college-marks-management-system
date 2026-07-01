import os
import io
import openpyxl
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from departments.models import Department
from subjects.models import Subject, SubjectAssignment
from uploads.models import UploadHistory
from marks.models import StudentMarks
from reports.models import OfficialReport

User = get_user_model()

class CollegeMarksSystemTests(APITestCase):
    def setUp(self):
        # Create departments
        self.dept = Department.objects.create(
            department_name="Computer Science",
            department_code="CSE"
        )
        
        # Create subjects
        self.subject = Subject.objects.create(
            subject_code="R20-CS31",
            subject_name="Operating Systems",
            year=3,
            semester=1,
            credits=3.0,
            subject_type="THEORY",
            department=self.dept
        )

        # Create user roles
        self.admin_user = User.objects.create_user(
            username="admin1",
            password="testpassword123",
            role="ADMIN",
            email="admin@college.edu"
        )
        self.faculty_user = User.objects.create_user(
            username="faculty1",
            password="testpassword123",
            role="FACULTY",
            email="faculty@college.edu"
        )
        self.counselor_user = User.objects.create_user(
            username="counselor1",
            password="testpassword123",
            role="COUNSELOR",
            email="counselor@college.edu"
        )
        self.management_user = User.objects.create_user(
            username="management1",
            password="testpassword123",
            role="MANAGEMENT",
            email="management@college.edu"
        )

        # Create subject assignment mapping
        self.assignment = SubjectAssignment.objects.create(
            subject=self.subject,
            faculty=self.faculty_user,
            academic_year="2026-2027",
            semester=1,
            section="A",
            assigned_by=self.admin_user
        )

    def test_role_authentication(self):
        # Test Login API
        url = reverse('token_obtain_pair')
        response = self.client.post(url, {
            'username': 'faculty1',
            'password': 'testpassword123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['role'], 'FACULTY')

        # Test invalid login credentials
        response = self.client.post(url, {
            'username': 'faculty1',
            'password': 'wrongpassword'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_assigned_subjects_permissions(self):
        # Login as faculty
        self.client.force_authenticate(user=self.faculty_user)
        
        # Query assigned subjects view
        url = reverse('faculty_assignments')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['subject_detail']['subject_code'], "R20-CS31")

    def test_excel_marks_calculation_and_validation(self):
        # Setup mock Excel spreadsheet in memory
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Marks Template"
        
        headers = ["Roll Number", "Student Name", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Quiz", "Assignment"]
        ws.append(headers)
        
        # Student Alice: Q1=5, Q2=4, Q3=3, Q4=2, Q5=1, Q6=0, Quiz=4, Assignment=3
        # Calculation expectations:
        # Highest Q1-Q2 = 5
        # Highest Q3-Q4 = 3
        # Highest Q5-Q6 = 1
        # Question Total = 5+3+1 = 9
        # Question Total / 2 = 4.5
        # Mid Total = 4.5 + 4 (Quiz) + 3 (Assignment) = 11.5
        ws.append(["20A91A0501", "Alice", 5, 4, 3, 2, 1, 0, 4, 3])
        
        file_stream = io.BytesIO()
        wb.save(file_stream)
        file_stream.seek(0)
        file_stream.name = "test_mid1_alice.xlsx"

        self.client.force_authenticate(user=self.faculty_user)

        # Upload Mid-1 spreadsheet
        url = reverse('upload_mid1')
        response = self.client.post(url, {
            'assignment_id': self.assignment.id,
            'file': file_stream
        }, format='multipart')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['upload_status'], 'SUCCESS')

        # Verify StudentMarks calculations are parsed and stored accurately
        alice_marks = StudentMarks.objects.filter(
            subject_assignment_id=self.assignment.id,
            exam_type='MID1',
            roll_number="20A91A0501"
        ).first()

        self.assertIsNotNone(alice_marks)
        self.assertEqual(alice_marks.q1, 5.0)
        self.assertEqual(alice_marks.q2, 4.0)
        self.assertEqual(alice_marks.quiz, 4.0)
        self.assertEqual(alice_marks.assignment, 3.0)
        self.assertEqual(alice_marks.highest_q1_q2, 5.0)
        self.assertEqual(alice_marks.highest_q3_q4, 3.0)
        self.assertEqual(alice_marks.highest_q5_q6, 1.0)
        self.assertEqual(alice_marks.question_total, 9.0)
        self.assertEqual(alice_marks.question_total_div_2, 4.5)
        self.assertEqual(alice_marks.mid_total, 11.5)

    def test_report_compilation_and_warnings(self):
        # 1. Upload Alice's Mid-1 marks
        wb1 = openpyxl.Workbook()
        ws1 = wb1.active
        ws1.append(["Roll Number", "Student Name", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Quiz", "Assignment"])
        ws1.append(["20A91A0501", "Alice", 5, 4, 3, 2, 1, 0, 4, 3])
        ws1.append(["20A91A0502", "Bob", 4, 4, 4, 4, 4, 4, 4, 4])
        
        fs1 = io.BytesIO()
        wb1.save(fs1)
        fs1.seek(0)
        fs1.name = "test_mid1.xlsx"

        self.client.force_authenticate(user=self.faculty_user)
        self.client.post(reverse('upload_mid1'), {'assignment_id': self.assignment.id, 'file': fs1}, format='multipart')

        # 2. Upload Alice's Mid-2 marks, leaving Bob out
        wb2 = openpyxl.Workbook()
        ws2 = wb2.active
        ws2.append(["Roll Number", "Student Name", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Quiz", "Assignment"])
        ws2.append(["20A91A0501", "Alice", 5, 4, 3, 2, 1, 0, 4, 3])
        
        fs2 = io.BytesIO()
        wb2.save(fs2)
        fs2.seek(0)
        fs2.name = "test_mid2.xlsx"

        self.client.post(reverse('upload_mid2'), {'assignment_id': self.assignment.id, 'file': fs2}, format='multipart')

        # 3. Compile Mid-2 report (Triggers Bob missing warnings)
        url = reverse('generate_report')
        response = self.client.post(url, {
            'assignment_id': self.assignment.id,
            'exam_type': 'MID2'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['report']['student_count'], 1)
        self.assertEqual(len(response.data['warnings']), 1)
        self.assertIn("20A91A0502", response.data['warnings'][0])

import os
from django.http import FileResponse, Http404
from django.conf import settings
from rest_framework import views, permissions, status, generics
from rest_framework.response import Response
from .services import generate_official_report
from .serializers import OfficialReportSerializer
from .models import OfficialReport
from departments.models import Department
from subjects.models import Subject, SubjectAssignment
from uploads.models import UploadHistory
from django.contrib.auth import get_user_model
from accounts.permissions import IsAdminCounselorOrManagement, IsFaculty
User = get_user_model()


def can_access_assignment(user, assignment):
    if user.role == 'FACULTY':
        return assignment.faculty_id == user.id
    return user.role in ['ADMIN', 'COUNSELOR', 'MANAGEMENT']


def can_access_report(user, report):
    return can_access_assignment(user, report.subject_assignment)

class GenerateReportView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        assignment_id = request.data.get('assignment_id')
        exam_type = request.data.get('exam_type')

        if not assignment_id:
            return Response({"detail": "assignment_id is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not exam_type or exam_type not in ['MID1', 'MID2']:
            return Response({"detail": "exam_type must be 'MID1' or 'MID2'."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            assignment = SubjectAssignment.objects.get(id=assignment_id)
            if not can_access_assignment(request.user, assignment):
                return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

            report, warnings = generate_official_report(assignment_id, exam_type)
            serializer = OfficialReportSerializer(report)
            return Response({
                "report": serializer.data,
                "warnings": warnings
            }, status=status.HTTP_201_CREATED)
        except SubjectAssignment.DoesNotExist:
            return Response({"detail": "Subject assignment does not exist."}, status=status.HTTP_400_BAD_REQUEST)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"detail": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class DownloadReportView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, filename):
        # Prevent Directory Traversal security attacks
        clean_filename = os.path.basename(filename)
        if clean_filename != filename:
            return Response({"detail": "Invalid filename syntax."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            report = OfficialReport.objects.select_related('subject_assignment__faculty').get(generated_filename=clean_filename)
        except OfficialReport.DoesNotExist:
            raise Http404("Report record does not exist.")
        if not can_access_report(request.user, report):
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
            
        file_path = os.path.join(settings.BASE_DIR.parent, 'generated_excels', filename)
        if not os.path.exists(file_path):
            raise Http404("Report file does not exist.")
            
        response = FileResponse(open(file_path, 'rb'), content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response

class DashboardStatsView(views.APIView):
    permission_classes = [IsAdminCounselorOrManagement]

    def get(self, request):

        total_departments = Department.objects.count()
        total_subjects = Subject.objects.count()
        total_faculty = User.objects.filter(role='FACULTY').count()
        total_assignments = SubjectAssignment.objects.count()

        # Count completed uploads: distinct successful uploads per assignment per exam type
        completed_uploads = UploadHistory.objects.filter(
            upload_status=UploadHistory.UploadStatus.SUCCESS
        ).values('subject_assignment', 'exam_type').distinct().count()

        total_potential_uploads = total_assignments * 2
        pending_uploads = max(0, total_potential_uploads - completed_uploads)

        return Response({
            "total_departments": total_departments,
            "total_subjects": total_subjects,
            "total_faculty": total_faculty,
            "total_assignments": total_assignments,
            "completed_uploads": completed_uploads,
            "pending_uploads": pending_uploads
        }, status=status.HTTP_200_OK)

class GeneratedReportsListView(generics.ListAPIView):
    serializer_class = OfficialReportSerializer
    permission_classes = [IsAdminCounselorOrManagement]

    def get_queryset(self):
        return OfficialReport.objects.select_related(
            'subject_assignment__faculty',
            'subject_assignment__subject__department',
        ).order_by('-generated_at')

class FacultyReportsListView(generics.ListAPIView):
    serializer_class = OfficialReportSerializer
    permission_classes = [IsFaculty]

    def get_queryset(self):
        return OfficialReport.objects.select_related(
            'subject_assignment__faculty',
            'subject_assignment__subject__department',
        ).filter(
            subject_assignment__faculty=self.request.user
        ).order_by('-generated_at')

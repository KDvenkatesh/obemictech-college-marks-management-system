from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import views, permissions, status, generics
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .services import generate_marks_template, validate_and_save_upload
from .serializers import UploadHistorySerializer
from accounts.permissions import IsAdminCounselorOrManagement, IsFaculty
from subjects.models import SubjectAssignment

class DownloadTemplateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        assignment_id = request.query_params.get('assignment_id')
        if not assignment_id:
            return Response({"detail": "assignment_id is required."}, status=status.HTTP_400_BAD_REQUEST)

        assignment = get_object_or_404(SubjectAssignment, id=assignment_id)
        if request.user.role == 'FACULTY' and assignment.faculty_id != request.user.id:
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        if request.user.role not in ['FACULTY', 'ADMIN', 'COUNSELOR', 'MANAGEMENT']:
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        buffer = generate_marks_template()
        response = HttpResponse(
            buffer.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename=marks_entry_template.xlsx'
        return response

class UploadMid1View(views.APIView):
    permission_classes = [IsFaculty]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        assignment_id = request.data.get('assignment_id')
        file = request.FILES.get('file')

        if not assignment_id:
            return Response({"detail": "assignment_id is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not file:
            return Response({"detail": "No file uploaded."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            record = validate_and_save_upload(
                assignment_id=assignment_id,
                file=file,
                exam_type='MID1',
                user=request.user
            )
            from marks.services import process_marks_excel
            success = process_marks_excel(record.id)
            record.refresh_from_db()
            
            if not success:
                return Response({
                    "detail": "Excel template validated, but row-level marks verification failed.",
                    "errors": record.remarks.split('\n')[1:] if record.remarks else []
                }, status=status.HTTP_400_BAD_REQUEST)
                
            serializer = UploadHistorySerializer(record)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"detail": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UploadMid2View(views.APIView):
    permission_classes = [IsFaculty]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        assignment_id = request.data.get('assignment_id')
        file = request.FILES.get('file')

        if not assignment_id:
            return Response({"detail": "assignment_id is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not file:
            return Response({"detail": "No file uploaded."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            record = validate_and_save_upload(
                assignment_id=assignment_id,
                file=file,
                exam_type='MID2',
                user=request.user
            )
            from marks.services import process_marks_excel
            success = process_marks_excel(record.id)
            record.refresh_from_db()
            
            if not success:
                return Response({
                    "detail": "Excel template validated, but row-level marks verification failed.",
                    "errors": record.remarks.split('\n')[1:] if record.remarks else []
                }, status=status.HTTP_400_BAD_REQUEST)
                
            serializer = UploadHistorySerializer(record)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"detail": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

from .models import UploadHistory

class UploadMonitoringView(views.APIView):
    permission_classes = [IsAdminCounselorOrManagement]

    def get(self, request):

        assignments = SubjectAssignment.objects.all().select_related('faculty', 'subject')
        
        success_uploads = UploadHistory.objects.filter(
            upload_status=UploadHistory.UploadStatus.SUCCESS
        ).values('subject_assignment_id', 'exam_type')

        success_map = {}
        for upload in success_uploads:
            asg_id = upload['subject_assignment_id']
            etype = upload['exam_type']
            if asg_id not in success_map:
                success_map[asg_id] = set()
            success_map[asg_id].add(etype)

        data = []
        for asg in assignments:
            asg_success = success_map.get(asg.id, set())
            data.append({
                "id": asg.id,
                "faculty_name": f"{asg.faculty.first_name} {asg.faculty.last_name}".strip() or asg.faculty.username,
                "subject_code": asg.subject.subject_code,
                "subject_name": asg.subject.subject_name,
                "department_code": asg.subject.department.department_code,
                "section": asg.section,
                "academic_year": asg.academic_year,
                "semester": asg.semester,
                "mid1_uploaded": 'MID1' in asg_success,
                "mid2_uploaded": 'MID2' in asg_success
            })
        return Response(data, status=status.HTTP_200_OK)

class FacultyUploadHistoryView(generics.ListAPIView):
    serializer_class = UploadHistorySerializer
    permission_classes = [IsFaculty]

    def get_queryset(self):
        return UploadHistory.objects.filter(faculty=self.request.user).order_by('-uploaded_at')

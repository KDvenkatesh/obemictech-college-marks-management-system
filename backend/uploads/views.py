from django.http import HttpResponse
from rest_framework import views, permissions, status
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .services import generate_marks_template, validate_and_save_upload
from .serializers import UploadHistorySerializer

class DownloadTemplateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        buffer = generate_marks_template()
        response = HttpResponse(
            buffer.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename=marks_entry_template.xlsx'
        return response

class UploadMid1View(views.APIView):
    permission_classes = [permissions.IsAuthenticated]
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
    permission_classes = [permissions.IsAuthenticated]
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

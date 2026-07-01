import os
from django.http import FileResponse, Http404
from django.conf import settings
from rest_framework import views, permissions, status
from rest_framework.response import Response
from .services import generate_official_report
from .serializers import OfficialReportSerializer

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
            report, warnings = generate_official_report(assignment_id, exam_type)
            serializer = OfficialReportSerializer(report)
            return Response({
                "report": serializer.data,
                "warnings": warnings
            }, status=status.HTTP_201_CREATED)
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
            
        file_path = os.path.join(settings.BASE_DIR.parent, 'generated_excels', filename)
        if not os.path.exists(file_path):
            raise Http404("Report file does not exist.")
            
        response = FileResponse(open(file_path, 'rb'), content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response

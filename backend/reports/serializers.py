from rest_framework import serializers
from .models import OfficialReport
from subjects.serializers import SubjectAssignmentSerializer

class OfficialReportSerializer(serializers.ModelSerializer):
    subject_assignment_detail = SubjectAssignmentSerializer(source='subject_assignment', read_only=True)

    class Meta:
        model = OfficialReport
        fields = [
            'id', 'subject_assignment', 'subject_assignment_detail', 'exam_type', 
            'original_template_name', 'generated_filename', 'download_url', 
            'student_count', 'generated_at'
        ]
        read_only_fields = ['id', 'generated_at']

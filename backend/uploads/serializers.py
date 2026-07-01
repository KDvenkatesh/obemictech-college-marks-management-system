from rest_framework import serializers
from .models import UploadHistory
from subjects.serializers import SubjectAssignmentSerializer
from accounts.serializers import UserSerializer

class UploadHistorySerializer(serializers.ModelSerializer):
    faculty_detail = UserSerializer(source='faculty', read_only=True)
    subject_assignment_detail = SubjectAssignmentSerializer(source='subject_assignment', read_only=True)

    class Meta:
        model = UploadHistory
        fields = [
            'id', 'faculty', 'faculty_detail', 'subject_assignment', 
            'subject_assignment_detail', 'exam_type', 'original_filename', 
            'stored_filename', 'upload_status', 'remarks', 'uploaded_at'
        ]
        read_only_fields = ['id', 'stored_filename', 'upload_status', 'remarks', 'uploaded_at']

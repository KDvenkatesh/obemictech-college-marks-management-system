from rest_framework import serializers
from .models import Subject, SubjectAssignment
from departments.serializers import DepartmentSerializer
from accounts.serializers import UserSerializer

class SubjectSerializer(serializers.ModelSerializer):
    department_detail = DepartmentSerializer(source='department', read_only=True)

    class Meta:
        model = Subject
        fields = [
            'id', 'subject_code', 'subject_name', 'year', 'semester', 
            'credits', 'subject_type', 'department', 'department_detail', 
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SubjectAssignmentSerializer(serializers.ModelSerializer):
    subject_detail = SubjectSerializer(source='subject', read_only=True)
    faculty_detail = UserSerializer(source='faculty', read_only=True)
    assigned_by_detail = UserSerializer(source='assigned_by', read_only=True)

    class Meta:
        model = SubjectAssignment
        fields = [
            'id', 'subject', 'subject_detail', 'faculty', 'faculty_detail',
            'academic_year', 'semester', 'section', 'assigned_by', 
            'assigned_by_detail', 'assigned_date', 'is_active', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'assigned_by', 'assigned_date', 'created_at', 'updated_at']

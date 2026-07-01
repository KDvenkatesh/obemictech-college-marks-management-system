from rest_framework import serializers
from .models import StudentMarks
from subjects.serializers import SubjectAssignmentSerializer

class StudentMarksSerializer(serializers.ModelSerializer):
    subject_assignment_detail = SubjectAssignmentSerializer(source='subject_assignment', read_only=True)

    class Meta:
        model = StudentMarks
        fields = [
            'id', 'subject_assignment', 'subject_assignment_detail', 'exam_type', 
            'roll_number', 'student_name', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 
            'quiz', 'assignment', 'highest_q1_q2', 'highest_q3_q4', 'highest_q5_q6', 
            'question_total', 'question_total_div_2', 'mid_total', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'highest_q1_q2', 'highest_q3_q4', 'highest_q5_q6', 
            'question_total', 'question_total_div_2', 'mid_total', 'created_at', 'updated_at'
        ]

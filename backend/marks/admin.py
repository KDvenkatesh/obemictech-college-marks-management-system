from django.contrib import admin
from .models import StudentMarks

@admin.register(StudentMarks)
class StudentMarksAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'roll_number', 'student_name', 'subject_assignment', 
        'exam_type', 'question_total', 'question_total_div_2', 
        'quiz', 'assignment', 'mid_total'
    ]
    list_filter = ['exam_type', 'subject_assignment__academic_year', 'subject_assignment__semester']
    search_fields = ['roll_number', 'student_name', 'subject_assignment__subject__subject_code']
    readonly_fields = [
        'highest_q1_q2', 'highest_q3_q4', 'highest_q5_q6', 
        'question_total', 'question_total_div_2', 'mid_total', 
        'created_at', 'updated_at'
    ]

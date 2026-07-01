from django.contrib import admin
from .models import Subject, SubjectAssignment

@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ['subject_code', 'subject_name', 'department', 'year', 'semester', 'credits', 'subject_type', 'is_active']
    list_filter = ['subject_type', 'year', 'semester', 'is_active', 'department']
    search_fields = ['subject_code', 'subject_name']


@admin.register(SubjectAssignment)
class SubjectAssignmentAdmin(admin.ModelAdmin):
    list_display = ['subject', 'faculty', 'academic_year', 'semester', 'section', 'assigned_by', 'assigned_date', 'is_active']
    list_filter = ['academic_year', 'semester', 'section', 'is_active']
    search_fields = ['subject__subject_code', 'subject__subject_name', 'faculty__username', 'faculty__first_name', 'faculty__last_name']

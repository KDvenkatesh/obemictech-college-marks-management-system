from django.contrib import admin
from .models import OfficialReport

@admin.register(OfficialReport)
class OfficialReportAdmin(admin.ModelAdmin):
    list_display = ['id', 'subject_assignment', 'exam_type', 'generated_filename', 'student_count', 'generated_at']
    list_filter = ['exam_type', 'generated_at']
    search_fields = ['subject_assignment__subject__subject_code', 'generated_filename']
    readonly_fields = ['generated_at']

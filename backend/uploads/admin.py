from django.contrib import admin
from .models import UploadHistory

@admin.register(UploadHistory)
class UploadHistoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'faculty', 'subject_assignment', 'exam_type', 'upload_status', 'original_filename', 'uploaded_at']
    list_filter = ['exam_type', 'upload_status', 'uploaded_at']
    search_fields = ['faculty__username', 'subject_assignment__subject__subject_code', 'original_filename']
    readonly_fields = ['uploaded_at']

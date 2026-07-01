from django.db import models
from django.conf import settings
from subjects.models import SubjectAssignment

class UploadHistory(models.Model):
    class ExamType(models.TextChoices):
        MID1 = 'MID1', 'Mid-1'
        MID2 = 'MID2', 'Mid-2'

    class UploadStatus(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        SUCCESS = 'SUCCESS', 'Success'
        FAILED = 'FAILED', 'Failed'

    faculty = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='upload_histories',
        help_text="Faculty member who uploaded the file"
    )
    subject_assignment = models.ForeignKey(
        SubjectAssignment,
        on_delete=models.CASCADE,
        related_name='upload_histories',
        help_text="The subject assignment mapping this upload belongs to"
    )
    exam_type = models.CharField(
        max_length=10,
        choices=ExamType.choices,
        help_text="Type of exam (Mid-1 or Mid-2)"
    )
    original_filename = models.CharField(max_length=255, help_text="Original uploaded file name")
    stored_filename = models.CharField(max_length=255, help_text="Unique stored file name inside uploads directory")
    upload_status = models.CharField(
        max_length=10,
        choices=UploadStatus.choices,
        default=UploadStatus.PENDING,
        help_text="Status of the upload"
    )
    remarks = models.TextField(blank=True, null=True, help_text="Success or validation failure remarks")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.subject_assignment.subject.subject_code} - {self.exam_type} - {self.upload_status} by {self.faculty.username}"

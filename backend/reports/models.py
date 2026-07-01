from django.db import models
from subjects.models import SubjectAssignment

class OfficialReport(models.Model):
    class ExamType(models.TextChoices):
        MID1 = 'MID1', 'Mid-1'
        MID2 = 'MID2', 'Mid-2'

    subject_assignment = models.ForeignKey(
        SubjectAssignment,
        on_delete=models.CASCADE,
        related_name='official_reports',
        help_text="The subject assignment this report belongs to"
    )
    exam_type = models.CharField(
        max_length=10,
        choices=ExamType.choices,
        help_text="Type of exam (Mid-1 or Mid-2)"
    )
    original_template_name = models.CharField(max_length=255, default='official_template.xlsx')
    generated_filename = models.CharField(max_length=255, help_text="Generated report filename on disk")
    download_url = models.CharField(max_length=255, help_text="Relative API download path")
    student_count = models.IntegerField(help_text="Number of students populated in report")
    generated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report {self.generated_filename} - {self.subject_assignment.subject.subject_code} ({self.exam_type})"

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from departments.models import Department

class Subject(models.Model):
    class SubjectType(models.TextChoices):
        THEORY = 'THEORY', 'Theory'
        PRACTICAL = 'PRACTICAL', 'Practical'
        SEMINAR = 'SEMINAR', 'Seminar'
        PROJECT = 'PROJECT', 'Project'

    subject_code = models.CharField(max_length=20, unique=True, help_text="Unique code of the subject")
    subject_name = models.CharField(max_length=150, help_text="Name of the subject")
    year = models.PositiveIntegerField(help_text="Year (1, 2, 3, 4)")
    semester = models.PositiveIntegerField(help_text="Semester (1 to 8)")
    credits = models.DecimalField(max_digits=4, decimal_places=2, help_text="Academic credits")
    subject_type = models.CharField(
        max_length=20,
        choices=SubjectType.choices,
        default=SubjectType.THEORY
    )
    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name='subjects',
        help_text="Department offering the subject"
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.subject_name} ({self.subject_code})"


class SubjectAssignment(models.Model):
    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name='assignments'
    )
    faculty = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='faculty_assignments',
        limit_choices_to={'role': 'FACULTY'}
    )
    academic_year = models.CharField(max_length=9, help_text="Academic year (e.g. 2026-2027)")
    semester = models.PositiveIntegerField(help_text="Semester number")
    section = models.CharField(max_length=5, help_text="Class section (e.g. A, B, C)")
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='made_assignments',
        limit_choices_to={'role__in': ['ADMIN', 'COUNSELOR']}
    )
    assigned_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['subject', 'academic_year', 'semester', 'section'],
                name='unique_subject_section_assignment'
            )
        ]

    def clean(self):
        super().clean()
        
        # Enforce faculty has role='FACULTY'
        if self.faculty_id:
            if self.faculty.role != 'FACULTY':
                raise ValidationError({'faculty': f"User '{self.faculty.username}' is not a Faculty member (Role: {self.faculty.role})."})
        
        # Enforce assigned_by has role='ADMIN' or 'COUNSELOR'
        if self.assigned_by_id:
            if self.assigned_by.role not in ['ADMIN', 'COUNSELOR']:
                raise ValidationError({'assigned_by': f"User '{self.assigned_by.username}' is not permitted to assign subjects (Role: {self.assigned_by.role})."})
                
        # Validate that the assignment semester matches the subject's semester
        if self.subject_id and self.semester != self.subject.semester:
            raise ValidationError({'semester': f"Assignment semester ({self.semester}) must match subject's semester ({self.subject.semester})."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.subject.subject_code} assigned to {self.faculty.username} for Sec {self.section} ({self.academic_year})"

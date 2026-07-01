from django.db import models
from subjects.models import SubjectAssignment

class StudentMarks(models.Model):
    class ExamType(models.TextChoices):
        MID1 = 'MID1', 'Mid-1'
        MID2 = 'MID2', 'Mid-2'

    subject_assignment = models.ForeignKey(
        SubjectAssignment,
        on_delete=models.CASCADE,
        related_name='student_marks',
        help_text="The subject assignment mapping this student record belongs to"
    )
    exam_type = models.CharField(
        max_length=10,
        choices=ExamType.choices,
        help_text="Type of exam (Mid-1 or Mid-2)"
    )
    roll_number = models.CharField(max_length=50, help_text="Roll number of the student")
    student_name = models.CharField(max_length=150, help_text="Name of the student")
    
    # Raw Marks Inputs (support decimals for finer marks granularity e.g. 7.5 or 3.5)
    q1 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Question 1 (Max 10)")
    q2 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Question 2 (Max 10)")
    q3 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Question 3 (Max 10)")
    q4 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Question 4 (Max 10)")
    q5 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Question 5 (Max 10)")
    q6 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Question 6 (Max 10)")
    quiz = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Online Quiz (Max 5)")
    assignment = models.DecimalField(max_digits=4, decimal_places=1, help_text="Marks in Assignment (Max 5)")
    
    # Calculated Fields (Stored for easy querying and reporting)
    highest_q1_q2 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Highest of Q1 and Q2 (Max 10)")
    highest_q3_q4 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Highest of Q3 and Q4 (Max 10)")
    highest_q5_q6 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Highest of Q5 and Q6 (Max 10)")
    question_total = models.DecimalField(max_digits=4, decimal_places=1, help_text="Sum of unit highests (Max 30)")
    question_total_div_2 = models.DecimalField(max_digits=4, decimal_places=1, help_text="Question Total divided by 2 (Max 15)")
    mid_total = models.DecimalField(max_digits=4, decimal_places=1, help_text="Final calculated mid total (Max 25)")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Student Marks"
        verbose_name_plural = "Student Marks List"
        constraints = [
            models.UniqueConstraint(
                fields=['subject_assignment', 'exam_type', 'roll_number'],
                name='unique_student_exam_marks'
            )
        ]

    def __str__(self):
        return f"{self.roll_number} - {self.subject_assignment.subject.subject_code} - {self.exam_type} (Total: {self.mid_total})"

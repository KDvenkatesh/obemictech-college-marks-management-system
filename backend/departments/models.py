from django.db import models

class Department(models.Model):
    department_name = models.CharField(max_length=100, unique=True, help_text="Full name of the department")
    department_code = models.CharField(max_length=10, unique=True, help_text="Short code of the department (e.g. CSE, ECE)")
    is_active = models.BooleanField(default=True, help_text="Designates whether this department is active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.department_name} ({self.department_code})"

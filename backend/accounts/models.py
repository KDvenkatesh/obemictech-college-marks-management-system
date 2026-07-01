from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        MANAGEMENT = 'MANAGEMENT', 'Management'
        ADMIN = 'ADMIN', 'Admin'
        COUNSELOR = 'COUNSELOR', 'Counselor'
        FACULTY = 'FACULTY', 'Faculty'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.FACULTY,
        help_text="Role classification for the user"
    )

    @property
    def is_management(self):
        return self.role == self.Role.MANAGEMENT

    @property
    def is_admin_role(self):
        return self.role == self.Role.ADMIN

    @property
    def is_counselor(self):
        return self.role == self.Role.COUNSELOR

    @property
    def is_faculty(self):
        return self.role == self.Role.FACULTY

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


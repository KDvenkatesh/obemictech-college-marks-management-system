from django.urls import path
from .views import FacultyAssignmentsView

urlpatterns = [
    path('my-assignments/', FacultyAssignmentsView.as_view(), name='faculty_assignments'),
]

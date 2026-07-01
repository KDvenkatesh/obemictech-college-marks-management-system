from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import FacultyAssignmentsView, SubjectViewSet, SubjectAssignmentViewSet

router = DefaultRouter()
router.register('assignments', SubjectAssignmentViewSet, basename='assignment')
router.register('', SubjectViewSet, basename='subject')

urlpatterns = [
    path('my-assignments/', FacultyAssignmentsView.as_view(), name='faculty_assignments'),
    path('', include(router.urls)),
]

from rest_framework import generics, permissions
from .models import SubjectAssignment
from .serializers import SubjectAssignmentSerializer

class FacultyAssignmentsView(generics.ListAPIView):
    serializer_class = SubjectAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'FACULTY':
            return SubjectAssignment.objects.filter(faculty=user, is_active=True)
        return SubjectAssignment.objects.none()

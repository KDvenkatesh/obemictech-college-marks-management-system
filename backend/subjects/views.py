from rest_framework import generics, permissions, viewsets
from .models import Subject, SubjectAssignment
from .serializers import SubjectSerializer, SubjectAssignmentSerializer
from accounts.permissions import IsAdminCounselorOrManagement, IsAdminOrCounselor

class FacultyAssignmentsView(generics.ListAPIView):
    serializer_class = SubjectAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'FACULTY':
            return SubjectAssignment.objects.filter(faculty=user, is_active=True)
        return SubjectAssignment.objects.none()

class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAdminOrCounselor()]
        return [IsAdminOrCounselor()]

class SubjectAssignmentViewSet(viewsets.ModelViewSet):
    queryset = SubjectAssignment.objects.all()
    serializer_class = SubjectAssignmentSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAdminCounselorOrManagement()]
        return [IsAdminOrCounselor()]

    def perform_create(self, serializer):
        serializer.save(assigned_by=self.request.user)

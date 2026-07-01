from rest_framework import viewsets, permissions
from .models import Department
from .serializers import DepartmentSerializer
from accounts.permissions import IsAdminOrCounselor

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsAdminOrCounselor()]

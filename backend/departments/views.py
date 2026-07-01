from rest_framework import viewsets
from .models import Department
from .serializers import DepartmentSerializer
from accounts.permissions import IsAdminOrCounselor

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        return [IsAdminOrCounselor()]

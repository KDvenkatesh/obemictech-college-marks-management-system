from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.views import APIView
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from .serializers import CustomTokenObtainPairSerializer, UserSerializer, FacultyAdminSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response({"detail": "Refresh token is required."}, status=status.HTTP_400_BAD_REQUEST)
            
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"detail": "Logged out (token validation skipped)."}, status=status.HTTP_200_OK)

class CurrentUserView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

from .permissions import IsAdminOrCounselor
User = get_user_model()

class FacultyListView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrCounselor]

    def get(self, request):
        faculty = User.objects.filter(role='FACULTY').order_by('username')
        data = UserSerializer(faculty, many=True).data
        return Response(data)

    def post(self, request):
        serializer = FacultyAdminSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class FacultyDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrCounselor]

    def get_object(self, pk):
        return User.objects.get(pk=pk, role='FACULTY')

    def patch(self, request, pk):
        user = self.get_object(pk)
        serializer = FacultyAdminSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data)

    def delete(self, request, pk):
        user = self.get_object(pk)
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FacultyPasswordResetView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrCounselor]

    def post(self, request, pk):
        user = User.objects.get(pk=pk, role='FACULTY')
        password = request.data.get('password') or 'Temp@12345'
        user.set_password(password)
        user.save(update_fields=['password'])
        return Response({"detail": "Password reset successfully."}, status=status.HTTP_200_OK)


class FacultyToggleActiveView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrCounselor]

    def post(self, request, pk):
        user = User.objects.get(pk=pk, role='FACULTY')
        user.is_active = not user.is_active
        user.save(update_fields=['is_active'])
        return Response(UserSerializer(user).data, status=status.HTTP_200_OK)

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView, LogoutView, CurrentUserView,
    FacultyListView, FacultyDetailView, FacultyPasswordResetView, FacultyToggleActiveView
)

urlpatterns = [
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('logout/', LogoutView.as_view(), name='token_logout'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
    path('faculty/', FacultyListView.as_view(), name='faculty_list'),
    path('faculty/<int:pk>/', FacultyDetailView.as_view(), name='faculty_detail'),
    path('faculty/<int:pk>/reset-password/', FacultyPasswordResetView.as_view(), name='faculty_reset_password'),
    path('faculty/<int:pk>/toggle-active/', FacultyToggleActiveView.as_view(), name='faculty_toggle_active'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

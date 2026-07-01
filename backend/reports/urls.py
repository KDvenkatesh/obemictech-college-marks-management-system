from django.urls import path
from .views import GenerateReportView, DownloadReportView, DashboardStatsView, GeneratedReportsListView, FacultyReportsListView

urlpatterns = [
    path('generate/', GenerateReportView.as_view(), name='generate_report'),
    path('download/<str:filename>/', DownloadReportView.as_view(), name='download_report'),
    path('dashboard-stats/', DashboardStatsView.as_view(), name='dashboard_stats'),
    path('list/', GeneratedReportsListView.as_view(), name='generated_reports_list'),
    path('my-reports/', FacultyReportsListView.as_view(), name='faculty_reports_list'),
]

from django.urls import path
from .views import GenerateReportView, DownloadReportView

urlpatterns = [
    path('generate/', GenerateReportView.as_view(), name='generate_report'),
    path('download/<str:filename>/', DownloadReportView.as_view(), name='download_report'),
]

from django.urls import path
from .views import DownloadTemplateView, UploadMid1View, UploadMid2View, UploadMonitoringView, FacultyUploadHistoryView

urlpatterns = [
    path('template/download/', DownloadTemplateView.as_view(), name='download_template'),
    path('upload-mid1/', UploadMid1View.as_view(), name='upload_mid1'),
    path('upload-mid2/', UploadMid2View.as_view(), name='upload_mid2'),
    path('monitoring/', UploadMonitoringView.as_view(), name='upload_monitoring'),
    path('my-history/', FacultyUploadHistoryView.as_view(), name='faculty_upload_history'),
]

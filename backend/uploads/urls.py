from django.urls import path
from .views import DownloadTemplateView, UploadMid1View, UploadMid2View

urlpatterns = [
    path('template/download/', DownloadTemplateView.as_view(), name='download_template'),
    path('upload-mid1/', UploadMid1View.as_view(), name='upload_mid1'),
    path('upload-mid2/', UploadMid2View.as_view(), name='upload_mid2'),
]

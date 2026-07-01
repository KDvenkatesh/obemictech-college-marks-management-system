from django.contrib import admin
from .models import Department

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ['department_code', 'department_name', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['department_name', 'department_code']

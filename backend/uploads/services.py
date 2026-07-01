import io
import os
import uuid
import openpyxl
from django.conf import settings
from django.utils import timezone
from subjects.models import SubjectAssignment
from .models import UploadHistory

def generate_marks_template():
    """
    Generates a blank Excel template buffer for internal marks entry.
    """
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Marks Entry"
    
    # Required template headers
    headers = ["Roll Number", "Student Name", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Quiz", "Assignment"]
    ws.append(headers)
    
    # Write a mock guidance row
    ws.append(["20A91A0501", "Student Name Placeholder", 8, 7, 9, 6, 8, 8, 4.5, 5])
    
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer


def validate_and_save_upload(assignment_id, file, exam_type, user):
    """
    Validates the uploaded file extension and spreadsheet structure, saves
    the file to the root uploads/ folder, and logs the outcome in UploadHistory.
    """
    try:
        assignment = SubjectAssignment.objects.get(id=assignment_id)
    except SubjectAssignment.DoesNotExist:
        raise ValueError("Subject assignment does not exist.")

    original_filename = file.name
    stored_filename = ""
    status = UploadHistory.UploadStatus.FAILED
    remarks = ""

    # 1. Validate that the faculty user owns this subject assignment mapping
    if assignment.faculty != user:
        remarks = f"User '{user.username}' does not own subject assignment ID {assignment_id}."
        UploadHistory.objects.create(
            faculty=user,
            subject_assignment=assignment,
            exam_type=exam_type,
            original_filename=original_filename,
            stored_filename="",
            upload_status=status,
            remarks=remarks
        )
        raise ValueError(remarks)

    # 2. Validate file extension is strictly .xlsx
    if not file.name.lower().endswith('.xlsx'):
        remarks = "Unsupported file format. Only Excel (.xlsx) files are allowed."
        UploadHistory.objects.create(
            faculty=user,
            subject_assignment=assignment,
            exam_type=exam_type,
            original_filename=original_filename,
            stored_filename="",
            upload_status=status,
            remarks=remarks
        )
        raise ValueError(remarks)

    # 3. Validate template spreadsheet structure (Headers checks)
    try:
        file.seek(0)
        wb = openpyxl.load_workbook(file, data_only=True)
        ws = wb.active
        
        # Read headers from row 1
        row_values = [cell.value for cell in ws[1] if cell.value is not None]
        required_headers = ["Roll Number", "Student Name", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Quiz", "Assignment"]
        cleaned_row = [str(val).strip() for val in row_values]
        
        # Check if all required headers exist
        missing = [h for h in required_headers if h not in cleaned_row]
        if missing:
            remarks = f"Invalid template headers. Missing required columns: {', '.join(missing)}."
            UploadHistory.objects.create(
                faculty=user,
                subject_assignment=assignment,
                exam_type=exam_type,
                original_filename=original_filename,
                stored_filename="",
                upload_status=status,
                remarks=remarks
            )
            raise ValueError(remarks)
    except Exception as e:
        if not remarks:
            remarks = f"Failed to parse Excel sheet structure: {str(e)}"
        UploadHistory.objects.create(
            faculty=user,
            subject_assignment=assignment,
            exam_type=exam_type,
            original_filename=original_filename,
            stored_filename="",
            upload_status=status,
            remarks=remarks
        )
        raise ValueError(remarks)

    # 4. Save validated file to uploads/ root folder
    try:
        ext = os.path.splitext(file.name)[1]
        unique_name = f"assignment_{assignment_id}_{exam_type}_{uuid.uuid4().hex}{ext}"
        upload_dir = os.path.join(settings.BASE_DIR.parent, 'uploads')
        
        # Create directory if missing
        if not os.path.exists(upload_dir):
            os.makedirs(upload_dir)
            
        dest_path = os.path.join(upload_dir, unique_name)
        
        file.seek(0)
        with open(dest_path, 'wb+') as destination:
            for chunk in file.chunks():
                destination.write(chunk)
                
        stored_filename = unique_name
        status = UploadHistory.UploadStatus.SUCCESS
        remarks = "File template validation and storage completed successfully."
    except Exception as e:
        remarks = f"Failed to write file to project storage: {str(e)}"
        UploadHistory.objects.create(
            faculty=user,
            subject_assignment=assignment,
            exam_type=exam_type,
            original_filename=original_filename,
            stored_filename="",
            upload_status=status,
            remarks=remarks
        )
        raise ValueError(remarks)

    # Save successful upload history record
    record = UploadHistory.objects.create(
        faculty=user,
        subject_assignment=assignment,
        exam_type=exam_type,
        original_filename=original_filename,
        stored_filename=stored_filename,
        upload_status=status,
        remarks=remarks
    )
    return record

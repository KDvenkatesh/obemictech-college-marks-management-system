import os
import openpyxl
from decimal import Decimal, InvalidOperation
from django.conf import settings
from django.db import transaction
from django.core.exceptions import ValidationError
from uploads.models import UploadHistory
from .models import StudentMarks

def process_marks_excel(upload_history_id):
    """
    Parses, validates, and processes an uploaded internal marks Excel file
    associated with the given UploadHistory ID.
    Updates UploadHistory status to SUCCESS or FAILED.
    """
    try:
        record = UploadHistory.objects.get(id=upload_history_id)
    except UploadHistory.DoesNotExist:
        raise ValueError("UploadHistory record does not exist.")

    # The uploads/ directory path
    upload_dir = os.path.join(settings.BASE_DIR.parent, 'uploads')
    file_path = os.path.join(upload_dir, record.stored_filename)

    if not os.path.exists(file_path):
        record.upload_status = UploadHistory.UploadStatus.FAILED
        record.remarks = f"Error: Stored file does not exist on disk at: {file_path}"
        record.save()
        return False

    errors = []
    processed_count = 0
    roll_numbers_in_sheet = set()
    rows_to_save = []

    try:
        wb = openpyxl.load_workbook(file_path, data_only=True)
        ws = wb.active

        # Helper to convert to clean Decimal
        def clean_decimal(val, field_name, row_idx, max_val):
            if val is None or str(val).strip() == "":
                errors.append(f"Row {row_idx}: '{field_name}' is blank.")
                return None
            try:
                dec = Decimal(str(val).strip())
                if dec < 0:
                    errors.append(f"Row {row_idx}: '{field_name}' cannot be negative ({val}).")
                    return None
                if dec > max_val:
                    errors.append(f"Row {row_idx}: '{field_name}' exceeds maximum limit of {max_val} ({val}).")
                    return None
                return dec
            except (InvalidOperation, ValueError):
                errors.append(f"Row {row_idx}: '{field_name}' is invalid ({val}). Must be a number.")
                return None

        # Iterate rows starting from row 2 (row 1 is headers)
        for idx, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
            # Check if entire row is empty (skip trailing empty rows)
            if all(cell is None or str(cell).strip() == "" for cell in row):
                continue

            # Read raw values (handle short rows cleanly)
            roll_number = row[0] if len(row) > 0 else None
            student_name = row[1] if len(row) > 1 else None
            q1_val = row[2] if len(row) > 2 else None
            q2_val = row[3] if len(row) > 3 else None
            q3_val = row[4] if len(row) > 4 else None
            q4_val = row[5] if len(row) > 5 else None
            q5_val = row[6] if len(row) > 6 else None
            q6_val = row[7] if len(row) > 7 else None
            quiz_val = row[8] if len(row) > 8 else None
            assignment_val = row[9] if len(row) > 9 else None

            # Validate Roll Number
            if not roll_number or str(roll_number).strip() == "":
                errors.append(f"Row {idx}: 'Roll Number' is empty.")
                continue
            
            roll_str = str(roll_number).strip()

            # Validate Duplicate Roll Numbers
            if roll_str in roll_numbers_in_sheet:
                errors.append(f"Row {idx}: Duplicate Roll Number '{roll_str}' detected in sheet.")
                continue
            roll_numbers_in_sheet.add(roll_str)

            # Validate Student Name
            if not student_name or str(student_name).strip() == "":
                errors.append(f"Row {idx}: 'Student Name' is empty.")
                continue
            name_str = str(student_name).strip()

            # Clean and validate marks
            row_error_count = len(errors)
            q1 = clean_decimal(q1_val, "Q1", idx, 10)
            q2 = clean_decimal(q2_val, "Q2", idx, 10)
            q3 = clean_decimal(q3_val, "Q3", idx, 10)
            q4 = clean_decimal(q4_val, "Q4", idx, 10)
            q5 = clean_decimal(q5_val, "Q5", idx, 10)
            q6 = clean_decimal(q6_val, "Q6", idx, 10)
            quiz = clean_decimal(quiz_val, "Quiz", idx, 5)
            assignment = clean_decimal(assignment_val, "Assignment", idx, 5)

            # If there are already validation errors on this row, skip calculations
            if len(errors) > row_error_count:
                continue

            # Calculations
            highest_q1_q2 = max(q1, q2)
            highest_q3_q4 = max(q3, q4)
            highest_q5_q6 = max(q5, q6)
            question_total = highest_q1_q2 + highest_q3_q4 + highest_q5_q6
            question_total_div_2 = question_total / Decimal('2.0')
            mid_total = question_total_div_2 + quiz + assignment

            # Stage records for transaction save
            rows_to_save.append({
                "roll_number": roll_str,
                "student_name": name_str,
                "q1": q1, "q2": q2, "q3": q3, "q4": q4, "q5": q5, "q6": q6,
                "quiz": quiz, "assignment": assignment,
                "highest_q1_q2": highest_q1_q2,
                "highest_q3_q4": highest_q3_q4,
                "highest_q5_q6": highest_q5_q6,
                "question_total": question_total,
                "question_total_div_2": question_total_div_2,
                "mid_total": mid_total
            })

        # Save to database if no validation errors occurred
        if len(errors) > 0:
            raise ValidationError(errors)

        with transaction.atomic():
            for data in rows_to_save:
                # Update or create StudentMarks
                StudentMarks.objects.update_or_create(
                    subject_assignment=record.subject_assignment,
                    exam_type=record.exam_type,
                    roll_number=data["roll_number"],
                    defaults={
                        "student_name": data["student_name"],
                        "q1": data["q1"],
                        "q2": data["q2"],
                        "q3": data["q3"],
                        "q4": data["q4"],
                        "q5": data["q5"],
                        "q6": data["q6"],
                        "quiz": data["quiz"],
                        "assignment": data["assignment"],
                        "highest_q1_q2": data["highest_q1_q2"],
                        "highest_q3_q4": data["highest_q3_q4"],
                        "highest_q5_q6": data["highest_q5_q6"],
                        "question_total": data["question_total"],
                        "question_total_div_2": data["question_total_div_2"],
                        "mid_total": data["mid_total"],
                    }
                )
                processed_count += 1

        record.upload_status = UploadHistory.UploadStatus.SUCCESS
        record.remarks = f"Successfully parsed and stored {processed_count} student marks rows."
        record.save()
        return True

    except ValidationError as ve:
        record.upload_status = UploadHistory.UploadStatus.FAILED
        record.remarks = "Validation Errors:\n" + "\n".join(ve.messages)
        record.save()
        return False
    except Exception as e:
        record.upload_status = UploadHistory.UploadStatus.FAILED
        record.remarks = f"Unexpected processing error: {str(e)}"
        record.save()
        return False

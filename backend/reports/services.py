import os
import time
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter
from django.conf import settings
from subjects.models import SubjectAssignment
from marks.models import StudentMarks
from .models import OfficialReport

def create_default_official_template(template_path):
    """
    Creates a styled official marks report template in the excel_templates/ folder
    if one is not already provided by the institution.
    """
    os.makedirs(os.path.dirname(template_path), exist_ok=True)
    
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Internal Marks Report"
    
    # Ensure grid lines are visible
    ws.views.sheetView[0].showGridLines = True
    
    # Design Styles
    navy_fill = PatternFill(start_color="1B365D", end_color="1B365D", fill_type="solid")
    light_blue_fill = PatternFill(start_color="F2F6FA", end_color="F2F6FA", fill_type="solid")
    white_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    bold_font = Font(name="Calibri", size=11, bold=True)
    regular_font = Font(name="Calibri", size=11)
    title_font = Font(name="Calibri", size=14, bold=True, color="1B365D")
    
    thin_border = Border(
        left=Side(style='thin', color='D3D3D3'),
        right=Side(style='thin', color='D3D3D3'),
        top=Side(style='thin', color='D3D3D3'),
        bottom=Side(style='thin', color='D3D3D3')
    )
    
    # Main Header Rows
    ws.merge_cells("A1:Q1")
    ws["A1"] = "COLLEGE OF ENGINEERING & TECHNOLOGY"
    ws["A1"].font = title_font
    ws["A1"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 30
    
    ws.merge_cells("A2:Q2")
    ws["A2"] = "OFFICIAL INTERNAL MARKS REPORT (MID-TERM EXAMINATIONS)"
    ws["A2"].font = Font(name="Calibri", size=12, bold=True)
    ws["A2"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[2].height = 20

    # Meta Data Placements (Row 4)
    ws["A4"] = "Subject Code & Name:"
    ws["A4"].font = bold_font
    ws.merge_cells("B4:G4")
    ws["B4"] = "[Subject Details Placeholder]"
    
    ws["H4"] = "Academic Year:"
    ws["H4"].font = bold_font
    ws.merge_cells("I4:K4")
    ws["I4"] = "[Academic Year]"

    ws["L4"] = "Exam Type:"
    ws["L4"].font = bold_font
    ws.merge_cells("M4:O4")
    ws["M4"] = "[MID-1/MID-2]"

    # Column Headers (Row 6)
    headers = [
        "S.No", "Roll Number", "Student Name", 
        "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", 
        "Highest Q1-Q2", "Highest Q3-Q4", "Highest Q5-Q6", 
        "Question Total", "Question Total / 2", 
        "Quiz", "Assignment", "Mid Total"
    ]
    
    ws.row_dimensions[6].height = 28
    for col_idx, text in enumerate(headers, start=1):
        cell = ws.cell(row=6, column=col_idx, value=text)
        cell.font = white_font
        cell.fill = navy_fill
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = thin_border
        
    # Auto-adjust column widths
    for col in ws.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        col_letter = get_column_letter(col[0].column)
        ws.column_dimensions[col_letter].width = max(max_len + 3, 10)
        
    wb.save(template_path)
    return template_path


def generate_official_report(subject_assignment_id, exam_type):
    """
    Compiles database marks records into the official Excel template, preserving
    formatting, writing formulas, and logging generation history details.
    """
    try:
        assignment = SubjectAssignment.objects.get(id=subject_assignment_id)
    except SubjectAssignment.DoesNotExist:
        raise ValueError("Subject assignment does not exist.")

    # 1. Fetch student marks
    marks_list = StudentMarks.objects.filter(
        subject_assignment=assignment,
        exam_type=exam_type
    ).order_by('roll_number')

    if not marks_list.exists():
        raise ValueError(f"No student marks found for assignment ID {subject_assignment_id} ({exam_type}). Please upload marks first.")

    # 2. Check for missing students warnings (compare with other midterm upload)
    warnings = []
    other_exam = 'MID2' if exam_type == 'MID1' else 'MID1'
    other_marks = StudentMarks.objects.filter(subject_assignment=assignment, exam_type=other_exam)
    if other_marks.exists():
        current_rolls = set(m.roll_number for m in marks_list)
        other_rolls = set(m.roll_number for m in other_marks)
        missing_rolls = other_rolls - current_rolls
        if missing_rolls:
            warnings.append(f"Missing students: {len(missing_rolls)} roll numbers were found in {other_exam} but are missing in {exam_type}: {', '.join(sorted(missing_rolls))}")

    # 3. Pathing Configuration
    template_dir = os.path.join(settings.BASE_DIR.parent, 'excel_templates')
    template_path = os.path.join(template_dir, 'official_template.xlsx')
    
    # Initialize template if not exists
    if not os.path.exists(template_path):
        create_default_official_template(template_path)

    # Output file settings
    timestamp = int(time.time())
    generated_name = f"report_{subject_assignment_id}_{exam_type}_{timestamp}.xlsx"
    output_dir = os.path.join(settings.BASE_DIR.parent, 'generated_excels')
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, generated_name)

    # 4. Open workbook and active sheet
    wb = openpyxl.load_workbook(template_path)
    ws = wb.active

    # Write Subject, Academic Year, and Exam Type metadata
    ws["B4"] = f"{assignment.subject.subject_code} - {assignment.subject.subject_name}"
    ws["I4"] = assignment.academic_year
    ws["M4"] = f"MID-TERM {exam_type[-1]}"

    # Styles
    thin_border = Border(
        left=Side(style='thin', color='D3D3D3'),
        right=Side(style='thin', color='D3D3D3'),
        top=Side(style='thin', color='D3D3D3'),
        bottom=Side(style='thin', color='D3D3D3')
    )
    regular_font = Font(name="Calibri", size=11)

    start_row = 7
    for idx, mark in enumerate(marks_list, start=1):
        row = start_row + idx - 1
        
        # Populate raw values
        ws.cell(row=row, column=1, value=idx).border = thin_border
        ws.cell(row=row, column=2, value=mark.roll_number).border = thin_border
        ws.cell(row=row, column=3, value=mark.student_name).border = thin_border
        ws.cell(row=row, column=4, value=float(mark.q1)).border = thin_border
        ws.cell(row=row, column=5, value=float(mark.q2)).border = thin_border
        ws.cell(row=row, column=6, value=float(mark.q3)).border = thin_border
        ws.cell(row=row, column=7, value=float(mark.q4)).border = thin_border
        ws.cell(row=row, column=8, value=float(mark.q5)).border = thin_border
        ws.cell(row=row, column=9, value=float(mark.q6)).border = thin_border
        ws.cell(row=row, column=15, value=float(mark.quiz)).border = thin_border
        ws.cell(row=row, column=16, value=float(mark.assignment)).border = thin_border

        # Interactive formulas mapping
        formula_cols = {
            10: f"=MAX(D{row}, E{row})",
            11: f"=MAX(F{row}, G{row})",
            12: f"=MAX(H{row}, I{row})",
            13: f"=SUM(J{row}, K{row}, L{row})",
            14: f"=M{row}/2",
            17: f"=N{row}+O{row}+P{row}"
        }

        for col_col, default_formula in formula_cols.items():
            cell = ws.cell(row=row, column=col_col)
            cell.border = thin_border
            # Do not overwrite if the template already has a formula in it
            if cell.value and str(cell.value).startswith('='):
                pass
            else:
                cell.value = default_formula

        # Apply fonts and cell alignment in student rows
        for c_idx in range(1, 18):
            cell = ws.cell(row=row, column=c_idx)
            cell.font = regular_font
            if c_idx not in [2, 3]:
                cell.alignment = Alignment(horizontal="center", vertical="center")
            else:
                cell.alignment = Alignment(horizontal="left", vertical="center")

    wb.save(output_path)

    # 5. Create database tracking record
    report_record = OfficialReport.objects.create(
        subject_assignment=assignment,
        exam_type=exam_type,
        original_template_name='official_template.xlsx',
        generated_filename=generated_name,
        download_url=f"/api/reports/download/{generated_name}/",
        student_count=marks_list.count()
    )

    return report_record, warnings

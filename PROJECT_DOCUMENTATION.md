# College Marks System - Project Documentation

This documentation provides details about the internal marks portal database schema, API endpoints, deployment guide, and role-based manuals.

---

## 1. Database Schema Design

The application utilizes a MySQL database structured around seven core tables, linked via foreign keys to track departments, subjects, faculty users, assignments, marks, and generated reports.

```mermaid
erDiagram
    USER {
        int id PK
        string username
        string password
        string role "ADMIN|COUNSELOR|FACULTY|MANAGEMENT"
        string email
        string first_name
        string last_name
        boolean is_active
    }
    DEPARTMENT {
        int id PK
        string department_name
        string department_code UNIQUE
        boolean is_active
    }
    SUBJECT {
        int id PK
        string subject_code UNIQUE
        string subject_name
        int year
        int semester
        float credits
        string subject_type "THEORY|LAB"
        int department_id FK
        boolean is_active
    }
    SUBJECT_ASSIGNMENT {
        int id PK
        int subject_id FK
        int faculty_id FK
        string academic_year
        int semester
        string section
        int assigned_by_id FK
        datetime assigned_date
        boolean is_active
    }
    UPLOAD_HISTORY {
        int id PK
        int faculty_id FK
        int subject_assignment_id FK
        string exam_type "MID1|MID2"
        string original_filename
        string stored_filename
        string upload_status "SUCCESS|FAILED"
        string remarks
        datetime uploaded_at
    }
    STUDENT_MARKS {
        int id PK
        int subject_assignment_id FK
        string exam_type "MID1|MID2"
        string roll_number
        string student_name
        float q1
        float q2
        float q3
        float q4
        float q5
        float q6
        float highest_q1_q2
        float highest_q3_q4
        float highest_q5_q6
        float question_total
        float question_total_div_2
        float quiz
        float assignment
        float mid_total
    }
    OFFICIAL_REPORT {
        int id PK
        int subject_assignment_id FK
        string exam_type "MID1|MID2"
        string original_template_name
        string generated_filename
        string download_url
        int student_count
        datetime generated_at
    }

    DEPARTMENT ||--o{ SUBJECT : houses
    SUBJECT ||--o{ SUBJECT_ASSIGNMENT : allocated
    USER ||--o{ SUBJECT_ASSIGNMENT : teaches
    USER ||--o{ SUBJECT_ASSIGNMENT : assigns
    USER ||--o{ UPLOAD_HISTORY : uploads
    SUBJECT_ASSIGNMENT ||--o{ UPLOAD_HISTORY : logs
    SUBJECT_ASSIGNMENT ||--o{ STUDENT_MARKS : evaluates
    SUBJECT_ASSIGNMENT ||--o{ OFFICIAL_REPORT : compiles
```

---

## 2. API Specifications

All endpoints require JWT Bearer Authentication except for Login. Include `Authorization: Bearer <token>` in the header.

### A. Authentication App
- **POST `/api/auth/login/`**: Authenticates credentials.
  - *Request*: `{"username": "<id>", "password": "<pass>"}`
  - *Response*: `{"access": "<token>", "refresh": "<token>", "role": "ADMIN|COUNSELOR|FACULTY|MANAGEMENT"}`
- **POST `/api/auth/logout/`**: Blacklists refresh token.
  - *Request*: `{"refresh": "<refresh_token>"}`
- **GET `/api/auth/me/`**: Retrieves profile details of the logged-in user.
- **GET `/api/auth/faculty/`**: Lists all active faculty users (restricted to `ADMIN` and `COUNSELOR`).

### B. Subjects & Assignments App
- **GET/POST/PATCH/DELETE `/api/departments/`**: CRUD operations on departments.
- **GET/POST/PATCH/DELETE `/api/subjects/`**: CRUD operations on subjects.
- **GET/POST/PATCH/DELETE `/api/subjects/assignments/`**: CRUD operations on allocations.
- **GET `/api/subjects/my-assignments/`**: Lists assigned subjects matching the logged-in faculty user.

### C. Uploads App
- **GET `/api/uploads/template/download/?assignment_id=<id>`**: Streams the blank Excel sheet template matching the course credits and type.
- **POST `/api/uploads/upload-mid1/`**: Uploads Mid-1 marks spreadsheet. Form-data containing `assignment_id` and `file`.
- **POST `/api/uploads/upload-mid2/`**: Uploads Mid-2 marks spreadsheet.
- **GET `/api/uploads/monitoring/`**: Renders completed vs pending upload states per assignment.
- **GET `/api/uploads/my-history/`**: Lists upload logs performed by the authenticated faculty user.

### D. Reports App
- **POST `/api/reports/generate/`**: Compiles database records, injects formulas, check warnings, and saves the sheet.
  - *Request*: `{"assignment_id": <id>, "exam_type": "MID1|MID2"}`
- **GET `/api/reports/download/<filename>/`**: Streams the compiled Excel file.
- **GET `/api/reports/dashboard-stats/`**: Compiles metrics indicators (totals and pending/completed upload ratios).
- **GET `/api/reports/list/`**: Lists all compiled reports.
- **GET `/api/reports/my-reports/`**: Lists generated reports compiled by the authenticated faculty user.

---

## 3. Deployment Guide

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL Server 8.0+

### A. Backend Setup
1. **Clone & Virtualenv**:
   ```bash
   git clone <repo_url> college_marks
   cd college_marks/backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. **Database Config**: Ensure MySQL is running, create the database, and configure `.env`:
   ```env
   SECRET_KEY=production-secret-key-here
   DEBUG=False
   DB_NAME=college_marks_db
   DB_USER=root
   DB_PASSWORD=yourpassword
   ```
3. **Migrations & Static Collect**:
   ```bash
   python manage.py migrate
   python manage.py collectstatic --noinput
   ```
4. **WSGI Server**: Run using Gunicorn (Linux) or Waitress (Windows):
   ```bash
   pip install waitress
   waitress-serve --port=8000 college_marks.wsgi:application
   ```

### B. Frontend Setup
1. **Build Assets**:
   ```bash
   cd ../frontend
   npm install
   npm run build
   ```
2. **Reverse Proxy (Nginx)**: Configure Nginx to serve Vite's `/dist` static folder directly and proxy `/api` requests to Gunicorn/Waitress running on port `8000`.

---

## 4. User Manuals

### A. Admin & Counselor Manual
1. **Configuring branches**: Open the *Departments* page and add branches (e.g. CSE).
2. **Creating syllabus**: Open *Subjects*, select type (Theory/Lab), credits, and semester, and hit save.
3. **Allocating teacher**: Open *Subject Assignments* and allocate the course to a faculty member for a specific section and year.
4. **Auditing**: Open the *Upload Monitoring* screen to check upload progress. Red pills represent pending uploads, and green pills represent completed uploads.

### B. Faculty Manual
1. **Fetching Template**: On the *My Subjects* dashboard, click **Download Excel Template** on the course card.
2. **Inputting Grades**: Open the sheet in Excel and fill in Student Roll Numbers, Names, and Marks. *Do not leave required cells blank, input negative values, or exceed maximum question marks.*
3. **Uploading Spreadsheet**: Click **Upload MID1** or **Upload MID2**, drag-and-drop the sheet, and hit submit. Inspect any formatting or marks errors in the validation logs.
4. **Compiling Reports**: Click **Generate Official Report** on the subject card, select the midterm, review warnings, and download the compiled sheet.

### C. Management Manual
1. **Monitoring Overview**: Log in to view overall upload progress represented by custom gauge charts.
2. **Filtering Schedules**: Filter faculty status schedules by department and academic year.
3. **Downloading Sheets**: Open *Official Reports* and download compiled files.

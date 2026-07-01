# College Marks System - MySQL Database Backup Utility
# This script extracts database parameters and exports a complete SQL dump.

# Define backup folder location
$BackupDir = Join-Path $PSScriptRoot "..\database_backups"
if (!(Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
}

# Timestamp for file uniqueness
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupFile = Join-Path $BackupDir "college_marks_backup_$Timestamp.sql"

Write-Host "--- College Marks System Database Backup Utility ---" -ForegroundColor Indigo
Write-Host "Using credentials to connect to local MySQL..." -ForegroundColor Slate

# Default params
$DbName = "college_marks_db"
$DbUser = "root"
$DbPassword = "46Varalakshmi" # Mapped from workspace configuration
$DbHost = "localhost"

# Execute dump using mysqldump utility
Write-Host "Running mysqldump..." -ForegroundColor Gray
& mysqldump --host=$DbHost --user=$DbUser --password=$DbPassword --databases $DbName --result-file=$BackupFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: Database backup written to:" -ForegroundColor Green
    Write-Host $BackupFile -ForegroundColor Cyan
} else {
    Write-Host "ERROR: mysqldump execution failed. Verify MySQL installation path and environment path setups." -ForegroundColor Red
}

# Complete ProbeSTEM Project Backup Script
# This script creates a comprehensive backup of the entire project including database

# Set timestamp for backup naming
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupDir = "D:\projects\probestem\backups\backup_$timestamp"

# Create backup directory
Write-Host "Creating backup directory: $backupDir" -ForegroundColor Green
New-Item -Path $backupDir -ItemType Directory -Force | Out-Null

# 1. Database Backup
Write-Host "Creating PostgreSQL database backup..." -ForegroundColor Yellow
$env:PGPASSWORD="sa"
$dbBackupPath = "$backupDir\database_backup_$timestamp.sql"
& "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" -h localhost -p 5432 -U sa -d web > $dbBackupPath

# 2. Copy entire project directory (excluding node_modules and other unnecessary files)
Write-Host "Copying project files..." -ForegroundColor Yellow
$projectBackupPath = "$backupDir\probestemm_project"
robocopy "D:\projects\probestem\probestemm" $projectBackupPath /E /XD node_modules .next dist build .git /XF *.log /MT:8 /NDL /NJH /NJS

# 3. Create environment backup (with sensitive data masked)
Write-Host "Creating environment configuration backup..." -ForegroundColor Yellow
$envContent = Get-Content "D:\projects\probestem\probestemm\backend\.env"
$maskedEnv = $envContent -replace '(PASSWORD=).*?(@|$)', '$1***MASKED***$2'
$maskedEnv | Out-File "$backupDir\env_template.txt" -Encoding UTF8

# 4. Create package.json info for both frontend and backend
Write-Host "Backing up package information..." -ForegroundColor Yellow
Copy-Item "D:\projects\probestem\probestemm\backend\package.json" "$backupDir\backend_package.json"
Copy-Item "D:\projects\probestem\probestemm\frontend2\package.json" "$backupDir\frontend_package.json"

# 5. Create restore instructions
$restoreInstructions = @"
# ProbeSTEM Project Restore Instructions
Generated: $(Get-Date)

## Prerequisites:
1. PostgreSQL 18+ installed
2. Node.js 18+ installed  
3. Bun runtime installed

## Database Restore:
1. Create database: CREATE DATABASE web;
2. Restore data: psql -h localhost -p 5432 -U sa -d web < database_backup_$timestamp.sql

## Project Setup:
1. Copy probestemm_project to desired location
2. Navigate to backend: cd probestemm_project/backend
3. Install dependencies: bun install
4. Copy .env file and update DATABASE_URL
5. Generate Prisma client: npx prisma generate
6. Navigate to frontend: cd ../frontend2  
7. Install dependencies: bun install
8. Start backend: cd ../backend && bun run dev
9. Start frontend: cd ../frontend2 && bun run dev

## Environment Variables:
- Update DATABASE_URL in .env file
- Check env_template.txt for reference

## Backup Contents:
- Database: database_backup_$timestamp.sql
- Project: probestemm_project/
- Package info: backend_package.json, frontend_package.json
- Environment template: env_template.txt
"@

$restoreInstructions | Out-File "$backupDir\RESTORE_INSTRUCTIONS.txt" -Encoding UTF8

# 6. Create backup summary
$summary = @"
# Backup Summary - $timestamp

## Files Created:
- Database backup: $(Split-Path $dbBackupPath -Leaf)
- Project backup: probestemm_project/
- Environment template: env_template.txt  
- Package files: backend_package.json, frontend_package.json
- Instructions: RESTORE_INSTRUCTIONS.txt

## Backup Size:
$(Get-ChildItem $backupDir -Recurse | Measure-Object -Property Length -Sum | ForEach-Object {"{0:N2} MB" -f ($_.Sum / 1MB)})

## Database Info:
- Host: localhost:5432
- Database: web
- User: sa

## Project Structure:
- Backend: Node.js/TypeScript with Prisma ORM
- Frontend: React/TypeScript with Vite
- Database: PostgreSQL

Backup completed successfully!
"@

$summary | Out-File "$backupDir\backup_summary.txt" -Encoding UTF8

Write-Host "`n=== BACKUP COMPLETED SUCCESSFULLY ===" -ForegroundColor Green
Write-Host "Backup location: $backupDir" -ForegroundColor Cyan
Write-Host "Database backup size: $((Get-Item $dbBackupPath).Length / 1KB) KB" -ForegroundColor Cyan
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Check backup contents in: $backupDir" -ForegroundColor White
Write-Host "2. Test restore process if needed" -ForegroundColor White
Write-Host "3. Consider storing backup in cloud/external storage" -ForegroundColor White
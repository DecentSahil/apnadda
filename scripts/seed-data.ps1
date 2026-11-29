# ==============================================================================
# ApnaDDA Quick Marketplace Seeder Script (PowerShell)
# ==============================================================================
# Usage:
#   .\scripts\seed-data.ps1 -Method API   (Seeds via running Spring Boot services, default)
#   .\scripts\seed-data.ps1 -Method SQL   (Seeds directly into PostgreSQL via psql)
# ==============================================================================

param(
    [ValidateSet("API", "SQL")]
    [string]$Method = "API",
    [string]$PgUser = "postgres",
    [string]$PgPort = "5432",
    [string]$PgHost = "localhost"
)

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  ApnaDDA Marketplace Data Seeder" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

if ($Method -eq "API") {
    Write-Host "`n[Method: REST API via API Gateway / Microservices]" -ForegroundColor Yellow
    Write-Host "Checking Node.js availability..."
    if (Get-Command node -ErrorAction SilentlyContinue) {
        Write-Host "Executing node scripts/seed-marketplace.mjs..." -ForegroundColor Green
        node "$PSScriptRoot\seed-marketplace.mjs"
    } else {
        Write-Host "Node.js not found in PATH. Please run via SQL method or install Node.js." -ForegroundColor Red
    }
} else {
    Write-Host "`n[Method: PostgreSQL Direct SQL Script]" -ForegroundColor Yellow
    $psqlPath = if (Get-Command psql -ErrorAction SilentlyContinue) { "psql" } else { "C:\Program Files\PostgreSQL\18\bin\psql.exe" }
    
    if (-not (Test-Path $psqlPath) -and (Get-Command psql -ErrorAction SilentlyContinue) -eq $null) {
        Write-Host "psql executable not found. Please provide valid path to PostgreSQL bin." -ForegroundColor Red
        exit 1
    }

    $sqlFile = Join-Path (Split-Path $PSScriptRoot -Parent) "docker\seed-all.sql"
    Write-Host "Running $sqlFile against $PgHost`:$PgPort as user $PgUser..." -ForegroundColor Green

    & $psqlPath -U $PgUser -h $PgHost -p $PgPort -f $sqlFile
    Write-Host "`nDirect SQL Seeding Completed!" -ForegroundColor Green
}

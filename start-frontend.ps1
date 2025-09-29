#!/usr/bin/env pwsh

# Frontend startup script for Mancunian Trades Post
Write-Host "Starting Mancunian Trades Post Frontend..." -ForegroundColor Green

# Get the directory where this script is located
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Change to the Frontend Code directory
$FrontendPath = Join-Path $ScriptDir "Frontend Code"
Set-Location $FrontendPath

Write-Host "Working directory: $(Get-Location)" -ForegroundColor Yellow

# Check if package.json exists
if (Test-Path "package.json") {
    Write-Host "Found package.json" -ForegroundColor Green
    
    # Check if node_modules exists, if not install dependencies
    if (!(Test-Path "node_modules")) {
        Write-Host "Installing dependencies..." -ForegroundColor Yellow
        npm install
    }
    
    # Start the development server
    Write-Host "Starting Next.js development server..." -ForegroundColor Green
    Write-Host "Frontend will be available at: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Backend API is at: http://localhost:8002" -ForegroundColor Cyan
    npm run dev
} else {
    Write-Host "Error: package.json not found in $(Get-Location)" -ForegroundColor Red
    Write-Host "Available files:" -ForegroundColor Yellow
    Get-ChildItem | Select-Object Name
}
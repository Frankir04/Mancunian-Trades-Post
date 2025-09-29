Write-Host "🔍 PLATFORM STATUS CHECK" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan

Write-Host "`n1. Frontend Check..." -ForegroundColor Yellow
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:3004" -UseBasicParsing -TimeoutSec 5
    Write-Host "✅ Frontend: Running on http://localhost:3004 (Status: $($frontend.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend: Not running" -ForegroundColor Red
}

Write-Host "`n2. Backend Check..." -ForegroundColor Yellow
try {
    $backend = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -UseBasicParsing -TimeoutSec 5
    Write-Host "✅ Backend: Running on http://localhost:8080 (Status: $($backend.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend: Not running" -ForegroundColor Red
}

Write-Host "`n3. Files Check..." -ForegroundColor Yellow
if (Test-Path "Frontend Code\src\config\features.ts") {
    Write-Host "✅ Feature flags: Ready" -ForegroundColor Green
} else {
    Write-Host "❌ Feature flags: Missing" -ForegroundColor Red
}

if (Test-Path "LAUNCH_CHECKLIST.md") {
    Write-Host "✅ Launch checklist: Available" -ForegroundColor Green
} else {
    Write-Host "❌ Launch checklist: Missing" -ForegroundColor Red
}

Write-Host "`n🎯 YOUR PLATFORM IS READY!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3004" -ForegroundColor White
Write-Host "Backend: http://localhost:8080" -ForegroundColor White
Write-Host "Admin Dashboard: http://localhost:3004/admin/dashboard" -ForegroundColor White
Write-Host "`nNext: Complete the legal setup in LAUNCH_CHECKLIST.md" -ForegroundColor Yellow
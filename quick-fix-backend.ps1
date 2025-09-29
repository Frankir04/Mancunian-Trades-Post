# 🛠️ QUICK FIX SCRIPT - BACKEND ISSUES

Write-Host "🔧 Mancunian Trades - Critical Backend Fixes" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Navigate to backend directory
Set-Location "C:\Users\franc\OneDrive\Desktop\Main Mancunian Trades Post Code\Backend Code"

Write-Host "`n1. Installing Missing Dependencies..." -ForegroundColor Yellow

# Activate virtual environment
& ".\.venv\Scripts\Activate.ps1"

# Install critical missing packages
Write-Host "   Installing psycopg2-binary..." -ForegroundColor Gray
pip install psycopg2-binary --quiet

Write-Host "   Installing additional database packages..." -ForegroundColor Gray  
pip install alembic sqlalchemy[asyncio] --quiet

Write-Host "   Installing WebSocket dependencies..." -ForegroundColor Gray
pip install python-multipart aiofiles --quiet

Write-Host "`n2. Checking Router Files..." -ForegroundColor Yellow

# Check if router files exist
$routers = @(
    "app\websocket_routes.py",
    "app\jobs_router.py", 
    "app\quotes_router.py",
    "app\reviews.py"
)

foreach ($router in $routers) {
    if (Test-Path $router) {
        Write-Host "   ✅ Found: $router" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Missing: $router" -ForegroundColor Red
    }
}

Write-Host "`n3. Testing Backend Restart..." -ForegroundColor Yellow

# Kill existing backend process
Get-Process | Where-Object {$_.ProcessName -eq "python" -and $_.CommandLine -like "*uvicorn*"} | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "   Starting backend server..." -ForegroundColor Gray
Start-Process -FilePath "python" -ArgumentList "-m", "uvicorn", "app.main:app", "--reload", "--port", "8000" -WorkingDirectory "." -WindowStyle Minimized

Write-Host "`n4. Waiting for server startup..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "`n5. Testing Core Endpoints..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/" -Method GET -TimeoutSec 5
    Write-Host "   ✅ Backend responding: $($response.message)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend not responding: $_" -ForegroundColor Red
}

try {
    $health = Invoke-RestMethod -Uri "http://localhost:8000/api/health" -Method GET -TimeoutSec 5
    Write-Host "   ✅ Health check: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Health check failed: $_" -ForegroundColor Red
}

Write-Host "`n6. Testing Router Endpoints..." -ForegroundColor Yellow

# Test WebSocket stats
try {
    $ws = Invoke-RestMethod -Uri "http://localhost:8000/api/websocket/stats" -Method GET -TimeoutSec 5
    Write-Host "   ✅ WebSocket router loaded: $($ws.connections) active connections" -ForegroundColor Green
} catch {
    Write-Host "   ❌ WebSocket router failed: $_" -ForegroundColor Red
}

# Test Jobs API
try {
    $jobs = Invoke-RestMethod -Uri "http://localhost:8000/api/jobs" -Method GET -Headers @{"Authorization"="Bearer dev_token_user_trader_001"} -TimeoutSec 5
    Write-Host "   ✅ Jobs router loaded: $($jobs.Count) jobs found" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Jobs router failed: $_" -ForegroundColor Red
}

# Test Quotes API
try {
    $quotes = Invoke-RestMethod -Uri "http://localhost:8000/api/quotes" -Method GET -Headers @{"Authorization"="Bearer dev_token_user_trader_001"} -TimeoutSec 5
    Write-Host "   ✅ Quotes router loaded: $($quotes.Count) quotes found" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Quotes router failed: $_" -ForegroundColor Red
}

Write-Host "`n7. Frontend Connection Test..." -ForegroundColor Yellow

try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5
    Write-Host "   ✅ Frontend accessible: Status $($frontend.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend issue: $_" -ForegroundColor Red
    Write-Host "   💡 Try: cd 'Frontend Code' && npm run dev" -ForegroundColor Cyan
}

Write-Host "`n🎯 QUICK TEST INSTRUCTIONS:" -ForegroundColor Cyan
Write-Host "1. Open browser: http://localhost:3000" -ForegroundColor White
Write-Host "2. Navigate to login page" -ForegroundColor White  
Write-Host "3. Use test token: dev_token_user_trader_001" -ForegroundColor Yellow
Write-Host "4. Check WebSocket connection in dashboard" -ForegroundColor White
Write-Host "5. Test job posting/browsing features" -ForegroundColor White

Write-Host "`n📋 STATUS SUMMARY:" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:8000" -ForegroundColor White
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White  
Write-Host "API Docs: http://localhost:8000/api/docs" -ForegroundColor White

Write-Host "`n✅ Quick fix script completed!" -ForegroundColor Green
Write-Host "Check the output above for any remaining issues." -ForegroundColor Gray
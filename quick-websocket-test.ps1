# 🚀 QUICK TEST SCRIPT - WEBSOCKET NOTIFICATIONS

# Start backend server
Write-Host "🔄 Starting Backend Server..." -ForegroundColor Yellow
Start-Process -FilePath "py" -ArgumentList "-3", "-m", "uvicorn", "app.main:app", "--reload", "--port", "8000" -WorkingDirectory "C:\Users\franc\OneDrive\Desktop\Main Mancunian Trades Post Code\Backend Code" -WindowStyle Minimized

# Wait for backend to start
Start-Sleep -Seconds 5

# Start frontend server  
Write-Host "🔄 Starting Frontend Server..." -ForegroundColor Yellow
Start-Process -FilePath "npm" -ArgumentList "run", "dev" -WorkingDirectory "C:\Users\franc\OneDrive\Desktop\Main Mancunian Trades Post Code\Frontend Code" -WindowStyle Minimized

# Wait for frontend to start
Start-Sleep -Seconds 10

Write-Host "✅ Both servers started!" -ForegroundColor Green
Write-Host ""
Write-Host "🧪 TESTING INSTRUCTIONS:" -ForegroundColor Cyan
Write-Host "1. Visit: http://localhost:3008/auth/login" -ForegroundColor White
Write-Host "2. Login with token: dev_token_user_trader_001" -ForegroundColor Yellow  
Write-Host "3. Check WebSocket status in dashboard (should be 🟢 Connected)" -ForegroundColor White
Write-Host "4. Test notification with:" -ForegroundColor White
Write-Host "   curl -X POST 'http://127.0.0.1:8000/api/websocket/test-notification' -H 'Authorization: Bearer dev_token_user_trader_001'" -ForegroundColor Yellow
Write-Host ""
Write-Host "📱 Mobile testing: Use your IP address instead of localhost" -ForegroundColor Magenta
Write-Host ""
Write-Host "Press any key to continue or Ctrl+C to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
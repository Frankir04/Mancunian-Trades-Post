@echo off
echo Starting Mancunian Trades servers...
echo.

REM Kill any existing processes
taskkill /f /im node.exe 2>nul
taskkill /f /im python.exe 2>nul

echo Starting Backend Server...
cd "C:\Users\franc\OneDrive\Desktop\Main Mancunian Trades Post Code\Backend Code"
start /B python simple_main.py

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
cd "C:\Users\franc\OneDrive\Desktop\Main Mancunian Trades Post Code\Frontend Code"
start /B npm start

echo.
echo Servers starting...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8003
echo.
pause
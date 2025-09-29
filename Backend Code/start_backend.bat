@echo off
cd /d "c:\Users\franc\OneDrive\Desktop\Main Mancunian Trades Post Code\Backend Code"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --log-level info
pause
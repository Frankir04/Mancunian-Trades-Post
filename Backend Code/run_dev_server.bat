@echo off
SET PYTHONPATH=%PYTHONPATH%;%~dp0
uvicorn app.main:app --reload --port 8000
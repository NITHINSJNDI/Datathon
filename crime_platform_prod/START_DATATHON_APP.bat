@echo off
echo Starting Datathon Backend...
start cmd /k "cd backend && set APP_ENV=development && python main.py"

echo Starting Datathon Frontend...
start cmd /k "cd frontend && npm start"

echo.
echo ========================================================
echo Datathon application is starting locally!
echo Backend will be available at http://localhost:8000
echo Frontend will automatically open at http://localhost:3000
echo ========================================================
echo.
pause

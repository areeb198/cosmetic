@echo off
echo ========================================
echo  Cosmetics & Jewelry Store Manager
echo ========================================
echo.
echo Starting the application...
echo.
cd /d "%~dp0"
npx vite build
npx electron .
pause

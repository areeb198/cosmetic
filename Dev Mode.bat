@echo off
echo Starting in Development Mode...
cd /d "%~dp0"
npx concurrently "npx vite" "npx wait-on http://localhost:5173 && npx electron . --dev"

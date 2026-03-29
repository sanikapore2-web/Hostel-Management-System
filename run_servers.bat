@echo off
echo Starting Smart Hostel Backend and Frontend...

:: Start the Django Backend in a new window
echo Starting Django Backend...
start cmd /k "cd backend && .\venv\Scripts\activate && python manage.py runserver"

:: Start the Vite React Frontend in a new window
echo Starting Vite Frontend...
start cmd /k "cd frontend && npm run dev"

echo Both servers are starting in separate windows.
echo You can now open your browser to http://localhost:5173/

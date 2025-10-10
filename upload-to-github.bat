@echo off
echo ========================================
echo Uploading Smart Exit Monitoring System to GitHub
echo ========================================
echo.

cd /d "%~dp0"

echo Step 1: Initializing Git repository...
"C:\Program Files\Git\bin\git.exe" init
if errorlevel 1 goto error

echo.
echo Step 2: Adding all files...
"C:\Program Files\Git\bin\git.exe" add .
if errorlevel 1 goto error

echo.
echo Step 3: Committing files...
"C:\Program Files\Git\bin\git.exe" commit -m "Initial commit - Add all project files"
if errorlevel 1 goto error

echo.
echo Step 4: Setting branch to main...
"C:\Program Files\Git\bin\git.exe" branch -M main
if errorlevel 1 goto error

echo.
echo Step 5: Adding GitHub remote...
"C:\Program Files\Git\bin\git.exe" remote add origin https://github.com/Kyliee2004/Smart-Exit-Monitoring-System.git
if errorlevel 1 (
    echo Remote already exists, updating...
    "C:\Program Files\Git\bin\git.exe" remote set-url origin https://github.com/Kyliee2004/Smart-Exit-Monitoring-System.git
)

echo.
echo Step 6: Pushing to GitHub...
echo You will be prompted to login to GitHub
"C:\Program Files\Git\bin\git.exe" push -u origin main
if errorlevel 1 goto error

echo.
echo ========================================
echo SUCCESS! Files uploaded to GitHub!
echo ========================================
pause
exit /b 0

:error
echo.
echo ========================================
echo ERROR: Something went wrong!
echo ========================================
pause
exit /b 1

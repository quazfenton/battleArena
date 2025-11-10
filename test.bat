@echo off
echo 🕹️  Testing Local LAN Arcade Setup...
echo.

:: Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found. Please install Node.js 16+
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✅ Node.js installed: %NODE_VERSION%

:: Check npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm not found. Please install npm
    exit /b 1
)

for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo ✅ npm installed: %NPM_VERSION%

:: Check node_modules
if exist "node_modules\" (
    echo ✅ Dependencies installed
) else (
    echo ⚠️  Dependencies not installed. Running npm install...
    call npm install
)

echo.
echo Checking required files...

set ALL_FOUND=true

if exist "server.js" (echo   ✅ server.js) else (echo   ❌ server.js MISSING & set ALL_FOUND=false)
if exist "config.js" (echo   ✅ config.js) else (echo   ❌ config.js MISSING & set ALL_FOUND=false)
if exist "package.json" (echo   ✅ package.json) else (echo   ❌ package.json MISSING & set ALL_FOUND=false)
if exist "public\index.html" (echo   ✅ public\index.html) else (echo   ❌ public\index.html MISSING & set ALL_FOUND=false)
if exist "public\css\style.css" (echo   ✅ public\css\style.css) else (echo   ❌ public\css\style.css MISSING & set ALL_FOUND=false)
if exist "public\js\main.js" (echo   ✅ public\js\main.js) else (echo   ❌ public\js\main.js MISSING & set ALL_FOUND=false)

echo.
if "%ALL_FOUND%"=="true" (
    echo 🎉 All files present! Ready to start.
    echo.
    echo Run one of these commands to start:
    echo   npm start          - Start the server
    echo   npm run dev        - Start with auto-reload
    echo   docker-compose up  - Start with Docker
    echo.
    echo Then visit: http://localhost:3000
) else (
    echo ❌ Some files are missing. Please check the installation.
    exit /b 1
)

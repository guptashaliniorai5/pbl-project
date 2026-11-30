$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

function Refresh-Path {
    $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path = "$machinePath;$userPath"
}

function Has-Command($cmd) {
    return [bool](Get-Command $cmd -ErrorAction SilentlyContinue)
}

Write-Host "[1/6] Checking Node.js..." -ForegroundColor Cyan
if (-not (Has-Command "node")) {
    Write-Host "Node.js not found. Installing Node.js LTS via winget..." -ForegroundColor Yellow
    if (Has-Command "winget") {
        winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
        Refresh-Path
    } else {
        Write-Host "ERROR: winget is not available. Please install Node.js LTS manually from https://nodejs.org/" -ForegroundColor Red
        exit 1
    }
}
Write-Host "Node.js version: $(node -v)" -ForegroundColor Green
Write-Host "npm version: $(npm -v)" -ForegroundColor Green

Write-Host "`n[2/6] Checking MongoDB Community Server..." -ForegroundColor Cyan
$mongoService = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue
$mongoExe = Get-ChildItem "C:\Program Files\MongoDB\Server\*\bin\mongod.exe" -ErrorAction SilentlyContinue | Select-Object -First 1

if (-not $mongoService -and -not $mongoExe -and -not (Has-Command "mongod")) {
    Write-Host "MongoDB not found. Installing MongoDB Community Server via winget..." -ForegroundColor Yellow
    if (Has-Command "winget") {
        winget install MongoDB.Server --accept-package-agreements --accept-source-agreements
        Refresh-Path
        $mongoService = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue
        $mongoExe = Get-ChildItem "C:\Program Files\MongoDB\Server\*\bin\mongod.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    } else {
        Write-Host "WARNING: winget is not available. Please install MongoDB Community Server from https://www.mongodb.com/try/download/community" -ForegroundColor Yellow
    }
}

if ($mongoService) {
    if ($mongoService.Status -ne "Running") {
        Write-Host "Starting MongoDB Windows service..." -ForegroundColor Yellow
        try {
            Start-Service -Name "MongoDB"
            Write-Host "MongoDB service is now running." -ForegroundColor Green
        } catch {
            Write-Host "Note: Could not start MongoDB service automatically (try running setup-windows.bat as Administrator)." -ForegroundColor Yellow
        }
    } else {
        Write-Host "MongoDB service is already running." -ForegroundColor Green
    }
} elseif ($mongoExe) {
    Write-Host "MongoDB binary found at $($mongoExe.FullName)." -ForegroundColor Green
}

Write-Host "`n[3/6] Configuring server/.env..." -ForegroundColor Cyan
$envPath = Join-Path $RootDir "server\.env"
$envExamplePath = Join-Path $RootDir "server\.env.example"
if (-not (Test-Path $envPath)) {
    if (Test-Path $envExamplePath) {
        Copy-Item $envExamplePath $envPath
        Write-Host "Created server/.env from server/.env.example." -ForegroundColor Green
    } else {
        @"
MONGO_URI=mongodb://127.0.0.1:27017/hostelos
JWT_SECRET=hostelos_niet_group_a15_super_secret_key
PORT=5000
"@ | Set-Content -Path $envPath -Encoding UTF8
        Write-Host "Created default server/.env." -ForegroundColor Green
    }
} else {
    Write-Host "server/.env already exists." -ForegroundColor Green
}

Write-Host "`n[4/6] Installing backend dependencies (/server)..." -ForegroundColor Cyan
Push-Location (Join-Path $RootDir "server")
npm install
Pop-Location

Write-Host "`n[5/6] Installing frontend dependencies (/client)..." -ForegroundColor Cyan
Push-Location (Join-Path $RootDir "client")
npm install
Pop-Location

Write-Host "`n[6/6] Training AI/ML model & seeding MongoDB..." -ForegroundColor Cyan
Push-Location (Join-Path $RootDir "server")
npm run train
try {
    npm run seed
    Write-Host "MongoDB seeded successfully!" -ForegroundColor Green
} catch {
    Write-Host "WARNING: Could not seed MongoDB yet. Ensure MongoDB is running, then run 'cd server && npm run seed'." -ForegroundColor Yellow
}
Pop-Location

Write-Host "`n============================================================" -ForegroundColor Green
Write-Host "  HostelOS Setup Complete!" -ForegroundColor Green
Write-Host "  Double-click 'start-hostelos.bat' to launch the app." -ForegroundColor Green
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  Backend : http://localhost:5000" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Green

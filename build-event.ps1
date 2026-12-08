# Builds the React frontend, bundles it into the Spring Boot jar, and packages it.
# Usage (from repo root):  .\build-event.ps1
$ErrorActionPreference = "Stop"

$Root      = $PSScriptRoot
$Frontend  = Join-Path $Root "frontend"
$Backend   = Join-Path $Root "backend"
$StaticDir = Join-Path $Backend "src\main\resources\static"
$DistDir   = Join-Path $Frontend "dist"

function Assert-LastExit([string]$step) {
    if ($LASTEXITCODE -ne 0) {
        throw "$step failed with exit code $LASTEXITCODE"
    }
}

# 1. Build the frontend
Write-Host "==> Building frontend" -ForegroundColor Cyan
Push-Location $Frontend
try {
    if (-not (Test-Path (Join-Path $Frontend "node_modules"))) {
        npm install
        Assert-LastExit "npm install"
    }
    npm run build
    Assert-LastExit "npm run build"
}
finally {
    Pop-Location
}

if (-not (Test-Path $DistDir)) {
    throw "Frontend build did not produce $DistDir"
}

# 2. Reset the backend static folder (keep .gitkeep so the folder stays tracked)
Write-Host "==> Refreshing backend static resources" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $StaticDir | Out-Null
Get-ChildItem -LiteralPath $StaticDir -Force |
    Where-Object { $_.Name -ne ".gitkeep" } |
    Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $DistDir "*") -Destination $StaticDir -Recurse -Force
$gitkeep = Join-Path $StaticDir ".gitkeep"
if (-not (Test-Path $gitkeep)) {
    New-Item -ItemType File -Path $gitkeep | Out-Null
}

# 3. Package the backend
Write-Host "==> Packaging backend" -ForegroundColor Cyan
Push-Location $Backend
try {
    mvn clean package -DskipTests
    Assert-LastExit "mvn package"
}
finally {
    Pop-Location
}

Write-Host ""
Write-Host "Done. Run with:" -ForegroundColor Green
Write-Host "  java -jar backend\target\riddle-event-0.0.1-SNAPSHOT.jar"

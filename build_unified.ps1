# Farmfinity 1-Click Unified Package Bundler Script
# This script builds the React frontend, copies the assets to the Spring Boot static resources, 
# and builds a single self-contained executable JAR.

$projectRoot = $PSScriptRoot
$frontendDir = "$projectRoot\frontend"
$backendDir = "$projectRoot\backend"
$staticResourcesDir = "$backendDir\src\main\resources\static"

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "       FARMFINITY UNIFIED PRODUCTION JAR BUILDER        " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green

# Step 1: Build the React Frontend
Write-Host "`n[Step 1/3] Building Vite React Frontend..." -ForegroundColor Cyan
Set-Location $frontendDir
$env:Path = "C:\Users\ELCOT\.gemini\antigravity\scratch\farmfinity\node-portable\node-v20.12.0-win-x64;" + $env:Path
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Error "React Frontend build failed!"
    Set-Location $projectRoot
    Exit 1
}

# Step 2: Copy Frontend Assets to Backend Static folder
Write-Host "`n[Step 2/3] Syncing frontend assets to Spring Boot static resources..." -ForegroundColor Cyan
if (Test-Path $staticResourcesDir) {
    Remove-Item -Recurse -Force "$staticResourcesDir\*" -ErrorAction SilentlyContinue
} else {
    New-Item -ItemType Directory -Path $staticResourcesDir -Force | Out-Null
}

Copy-Item -Path "$frontendDir\dist\*" -Destination $staticResourcesDir -Recurse -Force

Write-Host "✓ Sync complete. Frontend is now bundled in backend static folder." -ForegroundColor Green

# Step 3: Package Spring Boot Backend JAR
Write-Host "`n[Step 3/3] Packaging Spring Boot Executable JAR..." -ForegroundColor Cyan
Set-Location $backendDir
$env:JAVA_HOME = "C:\Users\ELCOT\.gemini\antigravity\scratch\farmfinity\jdk-portable\jdk-17.0.11+9"
$env:Path = "C:\Users\ELCOT\.gemini\antigravity\scratch\farmfinity\jdk-portable\jdk-17.0.11+9\bin;C:\Users\ELCOT\.gemini\antigravity\scratch\farmfinity\maven-portable\apache-maven-3.9.6\bin;" + $env:Path

mvn clean package -DskipTests

if ($LASTEXITCODE -ne 0) {
    Write-Error "Spring Boot packaging failed!"
    Set-Location $projectRoot
    Exit 1
}

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "✅ SUCCESS: Unified JAR created successfully!" -ForegroundColor Green
Write-Host "Target: $backendDir\target\backend-1.0.0.jar" -ForegroundColor Green
Write-Host "To run locally, execute: java -jar backend\target\backend-1.0.0.jar" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green

Set-Location $projectRoot

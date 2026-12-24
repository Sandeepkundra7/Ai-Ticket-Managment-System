# PowerShell script to run the Spring Boot backend
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# Check if mvn is installed in system PATH
$mvnCmd = Get-Command mvn -ErrorAction SilentlyContinue

if ($mvnCmd) {
    Write-Host "Using system Maven: $($mvnCmd.Source)" -ForegroundColor Green
    mvn spring-boot:run
    exit $LASTEXITCODE
}

# If not in PATH, check if portable Maven is already downloaded
$portableMvn = Join-Path $scriptDir "apache-maven-3.9.6\bin\mvn.cmd"

if (-not (Test-Path $portableMvn)) {
    Write-Host "Maven not found on system. Downloading portable Maven 3.9.6..." -ForegroundColor Cyan
    $zipPath = Join-Path $scriptDir "maven.zip"
    $url = "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip"
    
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $url -OutFile $zipPath
    
    Write-Host "Extracting Maven..." -ForegroundColor Cyan
    Expand-Archive -Path $zipPath -DestinationPath $scriptDir -Force
    Remove-Item -Path $zipPath -Force
}

Write-Host "Starting Spring Boot with portable Maven..." -ForegroundColor Green
& $portableMvn spring-boot:run

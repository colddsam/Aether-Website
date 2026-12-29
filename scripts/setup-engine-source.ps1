$ErrorActionPreference = 'Stop'
$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$ReferenceRoot = Join-Path $WorkspaceRoot 'reference'
$EnginePath = Join-Path $ReferenceRoot 'Aether'

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git was not found. Install Git for Windows, reopen PowerShell, and run this script again.'
}

if (Test-Path (Join-Path $EnginePath '.git')) {
    Write-Host "Aether source already exists at: $EnginePath" -ForegroundColor Green
    Write-Host 'No changes were made. Update it manually only when you want to refresh the source snapshot.'
    exit 0
}

if (Test-Path $EnginePath) {
    throw "The path exists but is not a Git checkout: $EnginePath. Rename/remove it or inspect it before retrying."
}

New-Item -ItemType Directory -Path $ReferenceRoot -Force | Out-Null
Write-Host 'Cloning Aether Engine source for read-only inspection...' -ForegroundColor Cyan
git clone --depth 1 https://github.com/colddsam/Aether.git $EnginePath
Write-Host "Done. Engine source is available at: $EnginePath" -ForegroundColor Green
Write-Host 'Keep this checkout read-only while building the website.'

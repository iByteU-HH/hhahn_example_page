# Lädt die Originalbilder von www.helmuthhahn.de nach assets/img
# Aufruf (im Repo-Ordner):  powershell -ExecutionPolicy Bypass -File tools\fetch-images.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$cfg  = Get-Content (Join-Path $PSScriptRoot 'images.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$dir  = Join-Path $root 'assets\img'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
foreach ($p in $cfg.images.PSObject.Properties) {
  $target = Join-Path $dir $p.Name
  if (Test-Path $target) { Write-Host "  vorhanden  $($p.Name)"; continue }
  $url = $cfg.base + $p.Value
  try {
    Invoke-WebRequest -Uri $url -OutFile $target -UseBasicParsing
    Write-Host "  geladen    $($p.Name)"
  } catch { Write-Warning "Fehler bei $url : $($_.Exception.Message)" }
}
Write-Host "Fertig. Bilder liegen in assets\img"

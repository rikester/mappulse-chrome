$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root "dist"
New-Item -ItemType Directory -Force -Path $dist | Out-Null

$zipPath = Join-Path $dist "mappulse-chrome-v1.0.0.zip"
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }

$staging = Join-Path $dist "_staging"
if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item -ItemType Directory -Force -Path $staging | Out-Null

Copy-Item (Join-Path $root "manifest.json") $staging
Copy-Item (Join-Path $root "service-worker.js") $staging
Copy-Item (Join-Path $root "sidepanel.html") $staging
Copy-Item (Join-Path $root "sidepanel.css") $staging
Copy-Item (Join-Path $root "sidepanel.js") $staging
Copy-Item (Join-Path $root "lib") $staging -Recurse
Copy-Item (Join-Path $root "icons") $staging -Recurse

Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $zipPath -Force
Remove-Item $staging -Recurse -Force

Write-Host "Packaged: $zipPath"

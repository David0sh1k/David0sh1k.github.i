# Сборка и выкладка «Deutsch bis B1» на игровой хаб (public/deutsch/).
#   powershell -ExecutionPolicy Bypass -File scripts\deploy.ps1
$ErrorActionPreference = 'Stop'
$Root = Split-Path $PSScriptRoot -Parent
Set-Location $Root
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Сборка не удалась' }
& "C:\Users\David\Desktop\Проекты\Game Hub\scripts\deploy-game.ps1" -Game deutsch -Dist (Join-Path $Root 'dist')
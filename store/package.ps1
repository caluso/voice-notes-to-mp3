# Builds the zip to upload to the Chrome Web Store: only what the extension runs.
#   powershell -File store\package.ps1
$ErrorActionPreference = 'Stop'
$root     = Split-Path -Parent $PSScriptRoot
$version  = (Get-Content (Join-Path $root 'manifest.json') -Raw | ConvertFrom-Json).version
$stage    = Join-Path $env:TEMP "vn2mp3-$version"
$zip      = Join-Path $PSScriptRoot "out\voice-notes-to-mp3-$version.zip"

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force $stage, (Split-Path $zip) | Out-Null
foreach ($item in 'manifest.json', '_locales', 'icons', 'src', 'vendor') {
  Copy-Item (Join-Path $root $item) $stage -Recurse
}
if (Test-Path $zip) { Remove-Item $zip }
# Not Compress-Archive: on Windows PowerShell it writes "src\hook.js" with
# backslashes, which Chrome treats as a broken path. tar writes "src/hook.js".
& "$env:SystemRoot\System32\tar.exe" -a -c -f $zip -C $stage manifest.json _locales icons src vendor
if ($LASTEXITCODE) { throw 'tar failed' }
Remove-Item $stage -Recurse -Force
"$zip  ({0:N0} KB)" -f ((Get-Item $zip).Length / 1KB)

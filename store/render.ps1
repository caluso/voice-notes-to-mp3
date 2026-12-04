# Renders the store graphics from store/src with headless Edge.
#   powershell -File store\render.ps1
$ErrorActionPreference = 'Stop'
$root    = Split-Path -Parent $PSScriptRoot
$src     = Join-Path $PSScriptRoot 'src'
$out     = Join-Path $PSScriptRoot 'out'
$icons   = Join-Path $root 'icons'
$browser = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP 'vn2mp3-render-profile'
New-Item -ItemType Directory -Force $out, $icons | Out-Null

function Render([string]$page, [string]$png, [int]$w, [int]$h, [switch]$transparent) {
  $url  = ([Uri](Join-Path $src $page)).AbsoluteUri
  $flags = @('--headless=new', '--disable-gpu', '--hide-scrollbars', "--user-data-dir=`"$profile`"",
             "--window-size=$w,$h", '--virtual-time-budget=4000', "--screenshot=`"$png`"")
  if ($transparent) { $flags += '--default-background-color=00000000' }
  if (Test-Path $png) { Remove-Item $png }
  # Edge chatters on stderr; run it as its own process so that isn't an error here
  Start-Process -FilePath $browser -ArgumentList ($flags + "`"$url`"") -Wait -WindowStyle Hidden
  # Edge returns before the file lands on slow disks
  for ($i = 0; $i -lt 40 -and -not (Test-Path $png); $i++) { Start-Sleep -Milliseconds 250 }
  if (-not (Test-Path $png)) { throw "no output for $page" }
  "{0,-22} {1}x{2}" -f (Split-Path -Leaf $png), $w, $h
}

# Icons (icons/*.png) are drawn from src/icon*.svg on a canvas at exact size,
# not here: headless Edge has a minimum window size and crops small renders.
Render 'screenshot-1.html' (Join-Path $out 'screenshot-1.png') 1280 800
Render 'screenshot-2.html' (Join-Path $out 'screenshot-2.png') 1280 800
Render 'promo-tile.html'   (Join-Path $out 'promo-tile-440x280.png') 440 280

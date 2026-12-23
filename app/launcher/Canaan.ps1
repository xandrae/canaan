# Lanceur Windows de Canaan.
# Démarre le serveur local sans fenêtre, ouvre l'accueil dans une fenêtre d'application
# (Edge, ou Chrome à défaut), puis arrête le serveur quand cette fenêtre est fermée.
# Aucune installation : Node.js est utilisé s'il est présent, sinon un petit serveur PowerShell.
# Un seul Canaan à la fois : un second lancement ramène la fenêtre ouverte, et les restes
# d'une session mal fermée (serveur, navigateur) sont arrêtés avant de repartir.
[CmdletBinding()]
param(
  [int]$Port = 41730
)

$ErrorActionPreference = "Stop"

$appRoot = Split-Path -Parent $PSScriptRoot
$dataRoot = Join-Path $env:LOCALAPPDATA "Canaan"
$profileDir = Join-Path $dataRoot "Navigateur"
$logFile = Join-Path $dataRoot "lanceur.log"
$launcherUrl = "http://localhost:$Port/launcher/index.html"
[System.IO.Directory]::CreateDirectory($dataRoot) | Out-Null

function Write-Log([string]$message) {
  $line = "{0:yyyy-MM-dd HH:mm:ss}  {1}`r`n" -f (Get-Date), $message
  for ($try = 0; $try -lt 5; $try++) {
    try { [System.IO.File]::AppendAllText($logFile, $line, [System.Text.Encoding]::UTF8); return } catch { Start-Sleep -Milliseconds 100 }
  }
}
Write-Log "Lancement (PID $PID, port $Port, dossier $appRoot)"

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName Microsoft.VisualBasic

function Show-Message([string]$text, [string]$icon = "Information") {
  [void][System.Windows.Forms.MessageBox]::Show($text, "Canaan", "OK", $icon)
}
function Show-Notice([string]$text) {
  # Launched hidden, the launcher has no window of its own: this box comes to the front anyway.
  [void][System.Windows.Forms.MessageBox]::Show($text, "Canaan", "OK", "Information", "Button1", "DefaultDesktopOnly")
}
function Test-PortOpen {
  $client = New-Object System.Net.Sockets.TcpClient
  try { $client.ConnectAsync("127.0.0.1", $Port).Wait(300) -and $client.Connected } catch { $false } finally { $client.Dispose() }
}
function Test-CanaanServer {
  try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/launcher/index.html" -UseBasicParsing -TimeoutSec 2
    return $response.StatusCode -eq 200 -and $response.Content -match "brand-letters"
  } catch { return $false }
}
function Find-Browser {
  $candidates = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
  )
  foreach ($path in $candidates) { if ($path -and (Test-Path -LiteralPath $path -PathType Leaf)) { return $path } }
  foreach ($exe in "msedge.exe", "chrome.exe") {
    foreach ($hive in "HKCU:", "HKLM:") {
      $registered = (Get-ItemProperty -LiteralPath "$hive\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$exe" -ErrorAction SilentlyContinue).'(default)'
      if ($registered -and (Test-Path -LiteralPath $registered -PathType Leaf)) { return $registered }
    }
  }
  return $null
}
function Get-ProfileProcesses {
  # Every Edge or Chrome process that uses Canaan's own profile (never the player's browser).
  $marker = $profileDir.ToLowerInvariant()
  @(Get-CimInstance Win32_Process -Filter "Name = 'msedge.exe' OR Name = 'chrome.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -and $_.CommandLine.ToLowerInvariant().Contains($marker) })
}
function Get-VisibleWindows {
  @(Get-ProfileProcesses | ForEach-Object { Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue } |
    Where-Object { $_.MainWindowHandle -ne 0 })
}
function Stop-ProfileProcesses([string]$reason) {
  $left = Get-ProfileProcesses
  if ($left.Count -eq 0) { return }
  Write-Log "$reason : arrêt de $($left.Count) processus du navigateur de Canaan"
  foreach ($process in $left) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 500
}
function Enable-AutoFullscreen {
  # Lets Canaan's page go full screen by itself when it was left that way. Only this
  # profile (Canaan's own window) and only Canaan's local address are concerned.
  $prefsFile = Join-Path $profileDir "Default\Preferences"
  $origin = "http://localhost:$Port,*"
  try {
    Add-Type -AssemblyName System.Web.Extensions
    $json = New-Object System.Web.Script.Serialization.JavaScriptSerializer
    $json.MaxJsonLength = [int]::MaxValue
    $json.RecursionLimit = 1000
    $data = $null
    if (Test-Path -LiteralPath $prefsFile -PathType Leaf) { $data = $json.DeserializeObject([System.IO.File]::ReadAllText($prefsFile)) }
    if ($data -isnot [System.Collections.Generic.IDictionary[string, object]]) { $data = [System.Collections.Generic.Dictionary[string, object]]::new() }
    $node = $data
    foreach ($key in "profile", "content_settings", "exceptions", "automatic_fullscreen") {
      if (-not $node.ContainsKey($key) -or $node[$key] -isnot [System.Collections.Generic.IDictionary[string, object]]) {
        $node[$key] = [System.Collections.Generic.Dictionary[string, object]]::new()
      }
      $node = $node[$key]
    }
    if ($node.ContainsKey($origin) -and $node[$origin] -is [System.Collections.Generic.IDictionary[string, object]] -and $node[$origin]["setting"] -eq 1) { return }
    $entry = [System.Collections.Generic.Dictionary[string, object]]::new()
    $entry["setting"] = 1
    $node[$origin] = $entry
    [System.IO.Directory]::CreateDirectory((Split-Path -Parent $prefsFile)) | Out-Null
    [System.IO.File]::WriteAllText($prefsFile, $json.Serialize($data), (New-Object System.Text.UTF8Encoding $false))
    Write-Log "Plein écran automatique autorisé pour $origin"
  }
  catch { Write-Log ("Plein écran automatique non configuré : " + $_.Exception.Message) }
}
function Get-OtherLaunchers {
  @(Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe' OR Name = 'pwsh.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match 'launcher\\Canaan\.ps1' })
}
function Get-PortServer {
  # The process listening on Canaan's port, when it is Canaan's own server.
  $owner = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess
  if (-not $owner) { return $null }
  $process = Get-CimInstance Win32_Process -Filter "ProcessId = $owner" -ErrorAction SilentlyContinue
  if ($process -and $process.CommandLine -match 'serve\.mjs|serve-windows\.ps1') { return $process }
  return $null
}

$server = $null
try {
  # 0. Un seul Canaan à la fois.
  $visible = Get-VisibleWindows
  if ($visible.Count -gt 0) {
    Write-Log "Canaan est déjà ouvert : message affiché, fenêtre ramenée au premier plan"
    Show-Notice "Canaan est déjà lancé.`n`nLa fenêtre du jeu va revenir au premier plan."
    try { [Microsoft.VisualBasic.Interaction]::AppActivate($visible[0].Id) } catch {}
    return
  }
  $others = Get-OtherLaunchers
  # A launcher started a moment ago is still opening its window: leave it alone.
  $starting = @($others | Where-Object { $_.CreationDate -and ((Get-Date) - $_.CreationDate).TotalSeconds -lt 30 })
  if ($starting.Count -gt 0) {
    Write-Log "Canaan est en cours de lancement (PID $($starting[0].ProcessId)) : message affiché"
    Show-Notice "Canaan est déjà en train de se lancer.`n`nPatientez quelques secondes : la fenêtre du jeu va s'ouvrir."
    return
  }
  foreach ($other in $others) {
    Write-Log "Ancien lanceur sans fenêtre (PID $($other.ProcessId)) : arrêté"
    Stop-Process -Id $other.ProcessId -Force -ErrorAction SilentlyContinue
  }
  Stop-ProfileProcesses "Session précédente mal fermée"
  $stale = Get-PortServer
  if ($stale) {
    Write-Log "Ancien serveur de Canaan (PID $($stale.ProcessId)) : arrêté"
    Stop-Process -Id $stale.ProcessId -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 400
  }

  # 1. Serveur local, démarré sans fenêtre.
  if (Test-PortOpen) {
    throw "Le port $Port est déjà utilisé par un autre programme. Fermez-le puis relancez Canaan."
  }
  $node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue
  if ($node) {
    $env:PORT = "$Port"
    $server = Start-Process -FilePath $node.Source -ArgumentList '"scripts\serve.mjs"' `
      -WorkingDirectory $appRoot -WindowStyle Hidden -PassThru
    Write-Log "Serveur Node.js démarré (PID $($server.Id))"
  }
  else {
    $fallback = Join-Path $appRoot "serve-windows.ps1"
    $server = Start-Process -FilePath "powershell.exe" `
      -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "`"$fallback`"", "-Port", "$Port" `
      -WindowStyle Hidden -PassThru
    Write-Log "Serveur PowerShell démarré (PID $($server.Id))"
  }
  $deadline = (Get-Date).AddSeconds(15)
  while (-not (Test-CanaanServer)) {
    if ($server.HasExited) { throw "Le serveur local de Canaan s'est arrêté au démarrage." }
    if ((Get-Date) -gt $deadline) { throw "Le serveur local de Canaan ne répond pas." }
    Start-Sleep -Milliseconds 150
  }

  # 2. Fenêtre d'accueil : une fenêtre d'application sur toute la zone de travail, sans barre d'adresse.
  $browser = Find-Browser
  if (-not $browser) {
    Write-Log "Ni Edge ni Chrome : navigateur par défaut"
    Start-Process $launcherUrl
    Show-Message "Canaan est ouvert dans votre navigateur.`n`nGardez cette fenêtre ouverte pendant la partie, puis cliquez sur OK pour arrêter Canaan."
    return
  }
  Enable-AutoFullscreen
  $area = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
  # Toute la zone de travail dès l'accueil : la partie garde la même fenêtre, sans saut de taille.
  $width = $area.Width
  $height = $area.Height
  $left = $area.Left
  $top = $area.Top
  $arguments = @(
    "--app=$launcherUrl",
    "--user-data-dir=`"$profileDir`"",
    "--window-size=$width,$height",
    "--window-position=$left,$top",
    "--autoplay-policy=no-user-gesture-required",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-mode",
    "--disable-features=Translate"
  )
  $window = Start-Process -FilePath $browser -ArgumentList $arguments -PassThru
  Write-Log "Fenêtre ouverte avec $(Split-Path -Leaf $browser) (PID $($window.Id))"

  # 3. Attendre qu'il ne reste plus de fenêtre Canaan, puis ne rien laisser derrière.
  $window.WaitForExit()
  $seen = (Get-Date)
  while ($true) {
    Start-Sleep -Seconds 1
    if ((Get-VisibleWindows).Count -gt 0) { $seen = Get-Date; continue }
    if ((Get-ProfileProcesses).Count -eq 0) { break }
    # No window left but processes linger (shutdown in progress): give them a few seconds.
    if (((Get-Date) - $seen).TotalSeconds -gt 6) { Stop-ProfileProcesses "Fermeture"; break }
  }
  Write-Log "Fenêtre fermée"
}
catch {
  Write-Log ("Erreur : " + $_.Exception.Message)
  Show-Message ("Impossible de lancer Canaan.`n`n" + $_.Exception.Message + "`n`nJournal : $logFile") "Error"
}
finally {
  if ($server -and -not $server.HasExited) {
    Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    Write-Log "Serveur arrêté"
  }
}

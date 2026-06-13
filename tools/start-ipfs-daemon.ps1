$ErrorActionPreference = "Stop"

$toolsDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$env:IPFS_PATH = Join-Path $toolsDir "ipfs-repo"
$kuboVersion = "v0.42.0"
$kuboFolder = Join-Path $toolsDir "kubo_$kuboVersion"
$ipfsExe = Join-Path $kuboFolder "kubo\ipfs.exe"
$zipPath = Join-Path $toolsDir "kubo_$kuboVersion`_windows-amd64.zip"
$downloadUrl = "https://dist.ipfs.tech/kubo/$kuboVersion/kubo_$kuboVersion`_windows-amd64.zip"

if (!(Test-Path $ipfsExe)) {
    Write-Host "Kubo IPFS not found. Downloading $kuboVersion..."
    Invoke-WebRequest -Uri $downloadUrl -OutFile $zipPath

    Write-Host "Extracting Kubo IPFS..."
    Expand-Archive -Path $zipPath -DestinationPath $kuboFolder -Force
}

if (!(Test-Path $env:IPFS_PATH)) {
    Write-Host "Initializing local IPFS repository..."
    & $ipfsExe init
}

& $ipfsExe daemon --offline

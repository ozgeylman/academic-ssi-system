$ErrorActionPreference = "Stop"

$toolsDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$env:IPFS_PATH = Join-Path $toolsDir "ipfs-repo"
$ipfsExe = Join-Path $toolsDir "kubo_v0.42.0\kubo\ipfs.exe"

& $ipfsExe daemon --offline

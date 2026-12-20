param(
    [Parameter(Mandatory = $true)]
    [string]$KvId,
    [string]$InputPath
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
    $nodeArgs = @('scripts/seed-full-disney.mjs', $KvId)
    if ($InputPath) {
        $nodeArgs += "--input=$InputPath"
    }
    & node @nodeArgs
    if ($LASTEXITCODE -ne 0) {
        throw "seed-full-disney.mjs failed with exit code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}
param(
    [Parameter(Mandatory = $true)]
    [string]$KvId,
    [string]$InputPath
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
    $nodeArgs = @('scripts/seed-mini-media-ai.mjs', $KvId)
    if ($InputPath) {
        $nodeArgs += "--input=$InputPath"
    }
    & node @nodeArgs
    if ($LASTEXITCODE -ne 0) {
        throw "seed-mini-media-ai.mjs failed with exit code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}

param(
    [Parameter(Mandatory = $true)]
    [string]$NamespaceId
)

$ErrorActionPreference = 'Stop'
$mjs = Join-Path $PSScriptRoot 'seed-subapi-vfs.mjs'
& node $mjs $NamespaceId
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

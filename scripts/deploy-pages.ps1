param(
    [Parameter(Mandatory = $true)]
    [string]$ProjectName
)

$ErrorActionPreference = 'Stop'
$mjs = Join-Path $PSScriptRoot 'deploy-pages.mjs'
& node $mjs $ProjectName
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

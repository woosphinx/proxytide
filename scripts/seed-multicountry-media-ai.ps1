param(
  [Parameter(Mandatory = $true)][string]$NamespaceId,
  [switch]$SkipBuild
)
$ErrorActionPreference = 'Stop'
if (-not $env:CLOUDFLARE_API_TOKEN) { throw 'CLOUDFLARE_API_TOKEN is not set.' }
if (-not $env:CLOUDFLARE_ACCOUNT_ID) { throw 'CLOUDFLARE_ACCOUNT_ID is not set.' }
$root = Split-Path -Parent $PSScriptRoot
$script = Join-Path $root 'scripts\seed-multicountry-media-ai.mjs'
$args = @($script, $NamespaceId)
if ($SkipBuild) { $args += '--skip-build' }
& node @args
if ($LASTEXITCODE -ne 0) { throw "Seed failed with exit code $LASTEXITCODE" }

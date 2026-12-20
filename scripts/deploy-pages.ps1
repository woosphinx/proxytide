param(
    [Parameter(Mandatory = $true)]
    [string]$ProjectName
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$pagesDir = Join-Path $root 'pages'
$workerFile = Join-Path $pagesDir '_worker.js'

if (-not (Test-Path -LiteralPath $workerFile)) {
    throw "pages/_worker.js not found. Run 'node scripts/restore-pages-worker.mjs' first."
}

Push-Location $root
try {
    & npx --yes wrangler pages deploy $pagesDir --project-name $ProjectName --branch main --commit-dirty=true
    if ($LASTEXITCODE -ne 0) {
        throw "wrangler pages deploy failed with exit code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}

Write-Host "OK: Pages project '$ProjectName' deployed. If bindings/env changed, confirm they are applied to the latest deployment."
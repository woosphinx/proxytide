param(
    [Parameter(Mandatory = $true)]
    [string]$NamespaceId
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$subapiDir = Join-Path $root 'personal-subapi'
$seedFile = Join-Path $subapiDir 'vfs-seed.json'

if (-not (Test-Path -LiteralPath $seedFile)) {
    throw "Seed file not found: $seedFile"
}

# Validate JSON and required key/value shape before uploading.
$entries = Get-Content -LiteralPath $seedFile -Raw | ConvertFrom-Json
if ($null -eq $entries -or $entries.Count -eq 0) {
    throw "Seed file contains no entries: $seedFile"
}
foreach ($entry in $entries) {
    if ([string]::IsNullOrWhiteSpace($entry.key) -or $null -eq $entry.value) {
        throw "Invalid seed entry (missing key or value): $seedFile"
    }
}

Write-Host "Seeding $($entries.Count) VFS entries into KV namespace $NamespaceId ..."

Push-Location $subapiDir
try {
    & npx --yes wrangler kv bulk put $seedFile --namespace-id $NamespaceId --remote
    if ($LASTEXITCODE -ne 0) {
        throw "wrangler kv bulk put failed with exit code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}

Write-Host "OK: VFS seed uploaded. Verify in Cloudflare Dashboard -> KV -> $NamespaceId (prefix: subconverter-data-v1/)."
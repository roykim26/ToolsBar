[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [ValidateNotNullOrEmpty()]
  [string]$Message,

  [Parameter(Position = 1, ValueFromRemainingArguments = $true)]
  [string[]]$AdditionalMessageParts = @(),

  [switch]$SkipWait,

  [ValidateRange(60, 3600)]
  [int]$TimeoutSeconds = 900,

  [string]$ProductionUrl = $env:PRODUCTION_URL
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if ($AdditionalMessageParts.Count -gt 0) {
  $Message = (@($Message) + $AdditionalMessageParts) -join " "
}

function Invoke-Checked {
  param(
    [Parameter(Mandatory = $true, Position = 0)][string]$Command,
    [Parameter(Position = 1, ValueFromRemainingArguments = $true)][string[]]$Arguments
  )

  & $Command @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "Command failed with exit code $LASTEXITCODE`: $Command $($Arguments -join ' ')"
  }
}

function Get-GitOutput {
  param([Parameter(Mandatory = $true)][string[]]$Arguments)

  $output = & git @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "Git command failed: git $($Arguments -join ' ')"
  }
  return (($output | Out-String).Trim())
}

$root = Split-Path -Parent $PSScriptRoot
$deployBranch = if ($env:DEPLOY_BRANCH) { $env:DEPLOY_BRANCH } else { "main" }
if ([string]::IsNullOrWhiteSpace($ProductionUrl)) {
  $ProductionUrl = "https://toolsbar.cn"
}
$ProductionUrl = $ProductionUrl.TrimEnd("/")

Push-Location $root
try {
  $branch = Get-GitOutput @("branch", "--show-current")
  if ($branch -ne $deployBranch) {
    throw "Current branch is '$branch'. Switch to '$deployBranch' before publishing."
  }

  $conflicts = Get-GitOutput @("diff", "--name-only", "--diff-filter=U")
  if ($conflicts) {
    throw "Resolve merge conflicts before publishing:`n$conflicts"
  }

  $status = Get-GitOutput @("status", "--short")
  if (-not $status) {
    Write-Host "No changes to publish."
    exit 0
  }

  Write-Host "Changes included in this release:" -ForegroundColor Cyan
  Write-Host $status

  Write-Host "Running preflight checks..." -ForegroundColor Cyan
  Invoke-Checked npm run preflight
  Write-Host "Running smoke tests..." -ForegroundColor Cyan
  Invoke-Checked npm run check

  Invoke-Checked git add -A
  Invoke-Checked git diff --cached --check

  $staged = Get-GitOutput @("diff", "--cached", "--name-only")
  if (-not $staged) {
    Write-Host "No staged changes to commit."
    exit 0
  }

  Invoke-Checked git commit -m $Message
  $sha = Get-GitOutput @("rev-parse", "HEAD")
  Invoke-Checked git push origin $deployBranch

  Write-Host "Pushed commit $sha." -ForegroundColor Green
  if ($SkipWait) {
    Write-Host "Skipped production verification because -SkipWait was supplied."
    exit 0
  }

  Write-Host "Waiting for $ProductionUrl to report commit $sha..." -ForegroundColor Cyan
  $deadline = [DateTimeOffset]::UtcNow.AddSeconds($TimeoutSeconds)
  $nextProgressAt = [DateTimeOffset]::MinValue

  while ([DateTimeOffset]::UtcNow -lt $deadline) {
    try {
      $cacheBust = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
      $health = Invoke-RestMethod `
        -Uri "$ProductionUrl/healthz?expected=$sha&cacheBust=$cacheBust" `
        -Headers @{ "Cache-Control" = "no-cache" } `
        -TimeoutSec 10

      if ($health.ok -eq $true -and $health.version -eq $sha) {
        Write-Host "Production is running commit $sha." -ForegroundColor Green
        exit 0
      }
    }
    catch {
      # A temporary 404 or connection error is expected while the workflow deploys.
    }

    if ([DateTimeOffset]::UtcNow -ge $nextProgressAt) {
      Write-Host "Deployment is still in progress..."
      $nextProgressAt = [DateTimeOffset]::UtcNow.AddSeconds(30)
    }
    Start-Sleep -Seconds 5
  }

  throw "Timed out after $TimeoutSeconds seconds. Check the repository's GitHub Actions run and the server deployment logs."
}
finally {
  Pop-Location
}

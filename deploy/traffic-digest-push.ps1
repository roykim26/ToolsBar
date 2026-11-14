# 读取服务器每日生成的流量摘要，并通过本机 lark-cli（bot 身份）发送给本人。
# 设计要点：
# - 推送与抓取解耦：服务器只负责抓取、完整报告和摘要落盘；本脚本失败不影响服务器任务。
# - 发送前校验 last-run.json（fetchStatus/analyzeStatus/digestStatus 均为 0 且为服务器当天），避免推送旧摘要。
# - 同一个摘要只发送一次，重复执行会跳过。
# - open_id 与服务器地址均不硬编码：open_id 从环境变量 TRAFFIC_DIGEST_LARK_OPEN_ID 或
#   本机 .env 读取；SSH 目标从环境变量 TOOLSBAR_SSH_HOST 或本机 .env 读取（user@host），
#   都不写入日志、不提交到仓库。

param(
  [string]$SshHost = "",
  [string]$KeyPath = "$env:USERPROFILE\.ssh\id_ed25519",
  [string]$RemoteDir = "/www/wwwroot/toolsbar_traffic",
  [string]$RepoRoot = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$OutputEncoding = $utf8NoBom
[Console]::OutputEncoding = $utf8NoBom

$logDir = Join-Path $RepoRoot "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logFile = Join-Path $logDir "traffic-digest-push.log"

function Write-Log {
  param([string]$Message)
  $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $Message
  Add-Content -Path $logFile -Value $line -Encoding UTF8
}

$envFile = Join-Path $RepoRoot ".env"

$openId = $env:TRAFFIC_DIGEST_LARK_OPEN_ID
if (-not $openId) {
  if (Test-Path $envFile) {
    $line = Get-Content $envFile | Where-Object { $_ -match '^TRAFFIC_DIGEST_LARK_OPEN_ID=' } | Select-Object -First 1
    if ($line) { $openId = $line.Substring($line.IndexOf('=') + 1).Trim() }
  }
}
if (-not $openId) {
  Write-Log "failed: TRAFFIC_DIGEST_LARK_OPEN_ID is not configured"
  exit 1
}

if (-not $SshHost) { $SshHost = $env:TOOLSBAR_SSH_HOST }
if (-not $SshHost -and (Test-Path $envFile)) {
  $line = Get-Content $envFile | Where-Object { $_ -match '^TOOLSBAR_SSH_HOST=' } | Select-Object -First 1
  if ($line) { $SshHost = $line.Substring($line.IndexOf('=') + 1).Trim() }
}
if (-not $SshHost) {
  Write-Log "failed: TOOLSBAR_SSH_HOST is not configured (set env var or add TOOLSBAR_SSH_HOST=user@host in .env)"
  exit 1
}

$larkCli = (Get-Command lark-cli -ErrorAction SilentlyContinue).Source
if (-not $larkCli) {
  $candidate = Get-ChildItem "$env:USERPROFILE\.trae-cn\plugins\trae-remote-official\lark\*\bin\lark-cli.exe" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($candidate) { $larkCli = $candidate.FullName }
}
if (-not $larkCli) {
  Write-Log "failed: lark-cli not found (PATH and plugin directory both empty)"
  exit 1
}

$remoteCommand = "date '+%F'; cat $RemoteDir/last-run.json; echo '@@DIGEST@@'; cat $RemoteDir/digest.txt"
$payload = (& ssh -o BatchMode=yes -o ConnectTimeout=15 -i $KeyPath $SshHost $remoteCommand 2>> $logFile) -join "`n"
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($payload)) {
  Write-Log "failed: cannot read remote digest (ssh exit $LASTEXITCODE)"
  exit 1
}

$parts = $payload -split "@@DIGEST@@"
if ($parts.Count -lt 2) {
  Write-Log "failed: remote payload has no digest marker"
  exit 1
}
$headLines = ($parts[0].Trim() -split "`n")
$serverDate = $headLines[0].Trim()
$statusText = ($headLines[1..($headLines.Count - 1)] -join "`n").Trim()
$digest = $parts[1].Trim()

try {
  $status = $statusText | ConvertFrom-Json
} catch {
  Write-Log "failed: last-run.json is not valid JSON"
  exit 1
}

if ($status.fetchStatus -ne 0 -or "$($status.analyzeStatus)" -ne "0" -or "$($status.digestStatus)" -ne "0") {
  Write-Log "skipped: fetch=$($status.fetchStatus) analyze=$($status.analyzeStatus) digest=$($status.digestStatus)"
  exit 1
}
if (-not ("$($status.finishedAt)" -like "$serverDate*")) {
  Write-Log "skipped: last run is not from today ($serverDate), finishedAt=$($status.finishedAt)"
  exit 1
}
if ([string]::IsNullOrWhiteSpace($digest) -or -not $digest.StartsWith("ToolsBar")) {
  Write-Log "failed: digest content is empty or unexpected"
  exit 1
}

$sha = [System.Security.Cryptography.SHA256]::Create()
$hash = -join ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($digest)) | ForEach-Object { $_.ToString("x2") })
$stateFile = Join-Path $logDir ".digest-last-sent"
if (Test-Path $stateFile) {
  $lastHash = (Get-Content $stateFile -Raw).Trim()
  if ($lastHash -eq $hash) {
    Write-Log "skipped: digest already sent"
    exit 0
  }
}

$result = $digest | & $larkCli im +messages-send --as bot --user-id $openId --text - 2>&1
$sendExit = $LASTEXITCODE
$resultText = ($result | Out-String).Trim()
if ($sendExit -ne 0 -or $resultText -notmatch '"ok"\s*:\s*true') {
  Write-Log "failed: lark-cli exit $sendExit"
  Write-Log ("lark-cli output: " + $resultText)
  exit 1
}

$messageId = if ($resultText -match '"message_id"\s*:\s*"([^"]+)"') { $Matches[1] } else { "-" }
Set-Content -Path $stateFile -Value $hash -Encoding ASCII
Write-Log "sent ok: message_id=$messageId chars=$($digest.Length)"
exit 0

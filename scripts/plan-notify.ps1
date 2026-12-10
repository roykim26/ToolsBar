# 读取 plan-runner 生成的 Markdown 报告，通过本机 lark-cli（bot 身份）发给本人。
#
# 用法：
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\plan-notify.ps1 -File docs\traffic\plan-log\latest.md
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\plan-notify.ps1 -File ... -DryRun
#
# 设计：
# - 复用已有验证过的通道（deploy/traffic-digest-push.ps1 同款 lark-cli bot 发送），不新建凭据。
# - open_id 从环境变量 TRAFFIC_DIGEST_LARK_OPEN_ID 或本机 .env 读取，不写日志、不提交仓库。
# - 内容按 hash 去重：同一份报告只发一次，重复执行跳过。
# - 超过 3500 字截断，完整内容留在 docs/traffic/plan-log/。

param(
  [string]$File = "docs\traffic\plan-log\latest.md",
  [switch]$DryRun,
  [string]$RepoRoot = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$OutputEncoding = $utf8NoBom
[Console]::OutputEncoding = $utf8NoBom

$logDir = Join-Path $RepoRoot "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logFile = Join-Path $logDir "plan-notify.log"

function Write-Log {
  param([string]$Message)
  $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $Message
  Add-Content -Path $logFile -Value $line -Encoding UTF8
}

$reportPath = if ([System.IO.Path]::IsPathRooted($File)) { $File } else { Join-Path $RepoRoot $File }
if (-not (Test-Path $reportPath)) {
  Write-Log "failed: report not found: $reportPath"
  Write-Error "report not found: $reportPath"
  exit 1
}

$markdown = Get-Content -Path $reportPath -Raw -Encoding UTF8
if ([string]::IsNullOrWhiteSpace($markdown)) {
  Write-Log "failed: report is empty"
  exit 1
}

# .md 表格转成飞书文本消息更易读的形式：去掉表格分隔行，用 · 连接
$lines = $markdown -split "`r?`n"
$out = New-Object System.Collections.Generic.List[string]
foreach ($line in $lines) {
  if ($line -match '^\|[\s\-:|]+\|$') { continue }
  if ($line -match '^\|') {
    $cells = ($line.Trim('|') -split '\|') | ForEach-Object { $_.Trim() }
    $out.Add("· " + ($cells -join "｜"))
    continue
  }
  $out.Add($line)
}
$text = ($out -join "`n").Trim()

$maxLen = 3500
if ($text.Length -gt $maxLen) {
  $text = $text.Substring(0, $maxLen) + "`n…（已截断，完整报告见 docs/traffic/plan-log/）"
}

if ($DryRun) {
  Write-Host "----- 待发送内容（$($text.Length) 字） -----"
  Write-Host $text
  Write-Log "dry-run: skipped send, chars=$($text.Length)"
  exit 0
}

# --- open_id ---
$envFile = Join-Path $RepoRoot ".env"
$openId = $env:TRAFFIC_DIGEST_LARK_OPEN_ID
if (-not $openId -and (Test-Path $envFile)) {
  $line = Get-Content $envFile | Where-Object { $_ -match '^TRAFFIC_DIGEST_LARK_OPEN_ID=' } | Select-Object -First 1
  if ($line) { $openId = $line.Substring($line.IndexOf('=') + 1).Trim() }
}
if (-not $openId) {
  Write-Log "failed: TRAFFIC_DIGEST_LARK_OPEN_ID is not configured"
  exit 1
}

# --- lark-cli ---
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

# --- 去重 ---
$sha = [System.Security.Cryptography.SHA256]::Create()
$hash = -join ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($text)) | ForEach-Object { $_.ToString("x2") })
$stateFile = Join-Path $logDir ".plan-last-sent"
if (Test-Path $stateFile) {
  $lastHash = (Get-Content $stateFile -Raw).Trim()
  if ($lastHash -eq $hash) {
    Write-Log "skipped: identical report already sent"
    exit 0
  }
}

$result = $text | & $larkCli im +messages-send --as bot --user-id $openId --text - 2>&1
$sendExit = $LASTEXITCODE
$resultText = ($result | Out-String).Trim()
if ($sendExit -ne 0 -or $resultText -notmatch '"ok"\s*:\s*true') {
  Write-Log "failed: lark-cli exit $sendExit"
  Write-Log ("lark-cli output: " + $resultText)
  exit 1
}

$messageId = if ($resultText -match '"message_id"\s*:\s*"([^"]+)"') { $Matches[1] } else { "-" }
Set-Content -Path $stateFile -Value $hash -Encoding ASCII
Write-Log "sent ok: message_id=$messageId chars=$($text.Length)"
Write-Host "sent ok: $messageId ($($text.Length) chars)"
exit 0

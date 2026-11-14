# 拉取生产服务器最新 Bing 快照，本地计算 SEO 监测指标，在基线/14/28/56 天检查点通过飞书推送汇总。
# 设计要点：
# - 只读取服务器已生成的快照，不在服务器执行新脚本，避免影响现有抓取任务。
# - 每次运行都会拉取最新快照并记录指标；只有基线、检查点和异常才推送，避免每天刷屏。
# - 同一检查点只推送一次，状态保存在 logs/.seo-monitor-sent.json。
# - open_id 与服务器地址均不硬编码：open_id 从环境变量 TRAFFIC_DIGEST_LARK_OPEN_ID 或
#   本机 .env 读取；SSH 目标从环境变量 TOOLSBAR_SSH_HOST 或本机 .env 读取（user@host），
#   都不写入日志、不提交到仓库。

param(
  [string]$SshHost = "",
  [string]$KeyPath = "$env:USERPROFILE\.ssh\id_ed25519",
  [string]$RemoteDir = "/www/wwwroot/toolsbar_traffic",
  [string]$RepoRoot = (Split-Path -Parent $PSScriptRoot),
  [switch]$Force,
  [switch]$NoPush
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$OutputEncoding = $utf8NoBom
[Console]::OutputEncoding = $utf8NoBom

$logDir = Join-Path $RepoRoot "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logFile = Join-Path $logDir "seo-monitor-push.log"
$stateFile = Join-Path $logDir ".seo-monitor-sent.json"
$dataDir = Join-Path $RepoRoot "data\traffic"
$monitorScript = Join-Path $RepoRoot "scripts\seo-monitor.js"
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null

function Write-Log {
  param([string]$Message)
  $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $Message
  Add-Content -Path $logFile -Value $line -Encoding UTF8
}

function Resolve-LarkCli {
  $cli = (Get-Command lark-cli -ErrorAction SilentlyContinue).Source
  if (-not $cli) {
    $candidate = Get-ChildItem "$env:USERPROFILE\.trae-cn\plugins\trae-remote-official\lark\*\bin\lark-cli.exe" -ErrorAction SilentlyContinue |
      Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($candidate) { $cli = $candidate.FullName }
  }
  return $cli
}

function Resolve-OpenId {
  $value = $env:TRAFFIC_DIGEST_LARK_OPEN_ID
  if (-not $value) {
    $envFile = Join-Path $RepoRoot ".env"
    if (Test-Path $envFile) {
      $line = Get-Content $envFile | Where-Object { $_ -match '^TRAFFIC_DIGEST_LARK_OPEN_ID=' } | Select-Object -First 1
      if ($line) { $value = $line.Substring($line.IndexOf('=') + 1).Trim() }
    }
  }
  return $value
}

function Resolve-SshHost {
  if ($SshHost) { return $SshHost }
  $value = $env:TOOLSBAR_SSH_HOST
  if (-not $value) {
    $envFile = Join-Path $RepoRoot ".env"
    if (Test-Path $envFile) {
      $line = Get-Content $envFile | Where-Object { $_ -match '^TOOLSBAR_SSH_HOST=' } | Select-Object -First 1
      if ($line) { $value = $line.Substring($line.IndexOf('=') + 1).Trim() }
    }
  }
  return $value
}

function Read-State {
  if (Test-Path $stateFile) {
    try { return (Get-Content $stateFile -Raw | ConvertFrom-Json) } catch { }
  }
  return [pscustomobject]@{ sent = [pscustomobject]@{} }
}

function Save-State {
  param($State)
  ($State | ConvertTo-Json -Depth 6) | Set-Content -Path $stateFile -Encoding UTF8
}

function Send-Lark {
  param([string]$Text, [string]$Key)
  $openId = Resolve-OpenId
  if (-not $openId) { Write-Log "failed: TRAFFIC_DIGEST_LARK_OPEN_ID is not configured"; return $false }
  $larkCli = Resolve-LarkCli
  if (-not $larkCli) { Write-Log "failed: lark-cli not found"; return $false }

  $state = Read-State
  if (-not $state.sent) { $state | Add-Member -NotePropertyName sent -NotePropertyValue ([pscustomobject]@{}) -Force }
  if (-not $Force -and $state.sent.PSObject.Properties.Name -contains $Key) {
    Write-Log "skipped: $Key already sent"
    return $true
  }

  $result = $Text | & $larkCli im +messages-send --as bot --user-id $openId --text - 2>&1
  $exit = $LASTEXITCODE
  $resultText = ($result | Out-String).Trim()
  if ($exit -ne 0 -or $resultText -notmatch '"ok"\s*:\s*true') {
    Write-Log "failed: lark-cli exit $exit"
    Write-Log ("lark-cli output: " + $resultText)
    return $false
  }

  $messageId = if ($resultText -match '"message_id"\s*:\s*"([^"]+)"') { $Matches[1] } else { "-" }
  $sha = [System.Security.Cryptography.SHA256]::Create()
  $hash = -join ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($Text)) | ForEach-Object { $_.ToString("x2") })
  $entry = [pscustomobject]@{ at = (Get-Date -Format "yyyy-MM-dd HH:mm:ss"); hash = $hash.Substring(0, 16) }
  $state.sent | Add-Member -NotePropertyName $Key -NotePropertyValue $entry -Force
  Save-State $state
  Write-Log "sent ok: key=$Key message_id=$messageId chars=$($Text.Length)"
  return $true
}

# 1. 解析 SSH 目标并读取服务器日期和最新快照文件名
$SshHost = Resolve-SshHost
if (-not $SshHost) {
  Write-Log "failed: TOOLSBAR_SSH_HOST is not configured (set env var or add TOOLSBAR_SSH_HOST=user@host in .env)"
  exit 1
}
$remoteCommand = "date '+%F'; cd $RemoteDir && ls -1t data | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}\.json$' | head -n 1"
$head = (& ssh -o BatchMode=yes -o ConnectTimeout=15 -i $KeyPath $SshHost $remoteCommand 2>> $logFile) -join "`n"
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($head)) {
  Write-Log "failed: cannot read remote snapshot list (ssh exit $LASTEXITCODE)"
  if (-not $NoPush) { Send-Lark -Text "ToolsBar SEO 监测｜异常`n无法连接服务器读取最新快照，本次监测跳过。" -Key ("alert-" + (Get-Date -Format "yyyy-MM-dd")) | Out-Null }
  exit 1
}
$headLines = ($head.Trim() -split "`n")
$serverDate = $headLines[0].Trim()
$snapshotName = $headLines[-1].Trim()
if ($snapshotName -notmatch '^\d{4}-\d{2}-\d{2}\.json$') {
  Write-Log "failed: unexpected snapshot name '$snapshotName'"
  exit 1
}

# 2. 拉取快照到本地
$localSnapshot = Join-Path $dataDir $snapshotName
& scp -o BatchMode=yes -o ConnectTimeout=15 -i $KeyPath "$SshHost`:$RemoteDir/data/$snapshotName" $localSnapshot 2>> $logFile | Out-Null
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $localSnapshot)) {
  Write-Log "failed: scp $snapshotName (exit $LASTEXITCODE)"
  if (-not $NoPush) { Send-Lark -Text "ToolsBar SEO 监测｜异常`n快照 $snapshotName 下载失败，请检查服务器与网络。" -Key ("alert-" + (Get-Date -Format "yyyy-MM-dd")) | Out-Null }
  exit 1
}

# 3. 本地计算指标
$jsonText = (& node $monitorScript --snapshot $localSnapshot --json 2>> $logFile) -join "`n"
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($jsonText)) {
  Write-Log "failed: seo-monitor.js exit $LASTEXITCODE"
  exit 1
}
$payload = $jsonText | ConvertFrom-Json
Write-Log ("snapshot=$snapshotName days=$($payload.days) checkpoint=$($payload.checkpoint) next=$($payload.nextCheckpoint)")

# 4. 快照新鲜度检查（服务器日期与快照日期相差超过 2 天视为抓取异常）
$snapshotDate = [datetime]::ParseExact($snapshotName.Substring(0, 10), "yyyy-MM-dd", $null)
$serverDateTime = [datetime]::ParseExact($serverDate, "yyyy-MM-dd", $null)
$staleDays = ($serverDateTime - $snapshotDate).Days
if ($staleDays -gt 2) {
  Write-Log "failed: snapshot is stale by $staleDays days"
  if (-not $NoPush) {
    Send-Lark -Text ("ToolsBar SEO 监测｜异常`n最新快照为 {0}，距今 {1} 天。服务器抓取可能失败，请检查 traffic-daily 任务。" -f $snapshotName.Substring(0, 10), $staleDays) -Key ("stale-" + $serverDate) | Out-Null
  }
  exit 1
}

# 5. 决定是否推送
if ($NoPush) {
  Write-Log "no-push mode, report:"
  Add-Content -Path $logFile -Value $payload.text -Encoding UTF8
  Write-Output $payload.text
  exit 0
}

if ($null -eq $payload.checkpoint) {
  $baselineText = (& node $monitorScript --snapshot $localSnapshot --mode baseline 2>> $logFile) -join "`n"
  if (-not [string]::IsNullOrWhiteSpace($baselineText)) { $payload.text = $baselineText }
  Send-Lark -Text $payload.text -Key "baseline" | Out-Null
  exit 0
}

$key = "d" + $payload.checkpoint
Send-Lark -Text $payload.text -Key $key | Out-Null
exit 0

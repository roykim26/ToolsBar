# ToolsBar SEO 计划执行器（每日 08:30 由任务计划调用）
# 1) 跑体检 + 到期项，写 docs/traffic/plan-log/
# 2) 把最新报告推到飞书（复用 lark-cli，bot 身份发给本人）
# 用 .ps1 而不是 .cmd：仓库路径含中文，批处理在代码页之间来回转码容易碎。

$ErrorActionPreference = 'Continue'
# node 输出的是 UTF-8 字节，PowerShell 默认按 GBK 解码管道 -> 中文会变成"瀹屾暣"这类乱码。
# 所以必须先把控制台输入输出编码钉成 UTF-8，再做重定向。
try {
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  [Console]::InputEncoding = [System.Text.Encoding]::UTF8
  $OutputEncoding = [System.Text.Encoding]::UTF8
} catch { }

$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

$node = 'D:\Program Files\nodejs\node.exe'
$logDir = Join-Path $root 'docs\traffic\plan-log'
$logs = Join-Path $root 'logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
New-Item -ItemType Directory -Force -Path $logs | Out-Null

$runnerLog = Join-Path $logDir 'runner.log'
$notifyLog = Join-Path $logs 'plan-notify.log'
$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
"`n===== $stamp run =====" | Out-File -FilePath $runnerLog -Append -Encoding utf8

& $node (Join-Path $root 'scripts\plan-runner.js') --run 2>&1 |
  Out-File -FilePath $runnerLog -Append -Encoding utf8
$runExit = $LASTEXITCODE
"runner exit=$runExit" | Out-File -FilePath $runnerLog -Append -Encoding utf8

$report = Join-Path $logDir 'latest.md'
if (Test-Path -LiteralPath $report) {
  # 注意：plan-notify.ps1 自己会写 logs\plan-notify.log（Add-Content UTF8），
  # 所以这里只能把它的控制台输出导到另一个文件，否则两个句柄抢同一个文件会 WriteError。
  & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'scripts\plan-notify.ps1') -File $report 2>&1 |
    Out-File -FilePath (Join-Path $logs 'plan-notify-stdout.log') -Append -Encoding utf8
}
exit 0

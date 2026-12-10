# 注册（或更新）每日计划任务：ToolsBar Plan Runner，每天 08:30
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup-plan-task.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$ps1 = Join-Path $root 'scripts\plan-daily.ps1'
$taskName = 'ToolsBar Plan Runner'

if (-not (Test-Path -LiteralPath $ps1)) { throw "找不到 $ps1" }

$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $ps1 + '"') `
  -WorkingDirectory $root
$trigger = New-ScheduledTaskTrigger -Daily -At 08:30
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable `
  -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 30) `
  -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null

$t = Get-ScheduledTask -TaskName $taskName
$i = Get-ScheduledTaskInfo -TaskName $taskName
"ok task={0}" -f $t.TaskName
"state={0}" -f $t.State
"next={0}" -f $i.NextRunTime
"action={0} {1}" -f $action.Execute, $action.Arguments

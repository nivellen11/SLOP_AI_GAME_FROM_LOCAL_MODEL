<#
.SYNOPSIS
    Ralph Loop runner for Emberlight autonomous development.

.DESCRIPTION
    Starts a fresh OpenCode session per iteration (build agent, local Ollama
    model, RALPH_PROMPT.md attached, archived), streams output to the
    terminal and to timestamped logs under logs/ralph/, then independently
    verifies the game (npm run verify) before counting an iteration as
    successful. Never modifies itself. Safe to stop with a STOP file.

.PARAMETER MaxHours
    Global execution deadline (default 8).

.PARAMETER MaxIterations
    Maximum iterations (default 100).

.PARAMETER IterationTimeoutMinutes
    Per-iteration timeout (default 90).

.PARAMETER MaxIdleIterations
    Stop after this many consecutive iterations with no meaningful
    (non-documentation) progress (default 3).

.PARAMETER MaxConsecutiveFailures
    Stop after this many consecutive failed iterations (default 3).

.PARAMETER Model
    OpenCode model reference (default ollama/muse-glimmer-1.5:latest).

.PARAMETER Auto
    Explicit opt-in for unattended execution: passes --auto to OpenCode so
    permission requests that are not explicitly denied are auto-approved.
    Without -Auto, OpenCode prompts for approvals as configured.

.EXAMPLE
    .\ralph.ps1 -MaxHours 8 -MaxIterations 100 -IterationTimeoutMinutes 90 -Auto

.NOTES
    Windows PowerShell 5.1 compatible. Stop gracefully by creating a file
    named STOP in the project root (checked between iterations).
#>
[CmdletBinding()]
param(
    [int]$MaxHours = 8,
    [int]$MaxIterations = 100,
    [int]$IterationTimeoutMinutes = 90,
    [int]$MaxIdleIterations = 3,
    [int]$MaxConsecutiveFailures = 3,
    [string]$Model = 'ollama/muse-glimmer-1.5:latest',
    [switch]$Auto
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# UTF-8 everywhere, including child processes started below.
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot

$LogDir = Join-Path $ProjectRoot 'logs\ralph'
if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Path $LogDir -Force | Out-Null }
$RunStamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$MasterLog = Join-Path $LogDir ("ralph-{0}.log" -f $RunStamp)
$LockFile = Join-Path $ProjectRoot 'ralph.lock'
$StopFile = Join-Path $ProjectRoot 'STOP'
$PromptFile = Join-Path $ProjectRoot 'RALPH_PROMPT.md'

function Write-Log {
    param([string]$Message)
    $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Write-Host $line
    Add-Content -Path $MasterLog -Value $line -Encoding UTF8
}

function Get-GitOutput {
    param([string[]]$Arguments)
    try {
        $out = & git @Arguments 2>$null
        if ($LASTEXITCODE -ne 0) { return $null }
        return ($out -join "`n").Trim()
    } catch { return $null }
}

# Runs a process, streaming stdout/stderr to the console and to $LogPath.
# Returns the exit code, or -1 if the timeout expired (process tree killed).
function Invoke-LoggedProcess {
    param(
        [string]$FileName,
        [string[]]$Arguments,
        [int]$TimeoutSeconds,
        [string]$LogPath
    )
    if (Test-Path $LogPath) { Remove-Item -Path $LogPath -Force }
    New-Item -ItemType File -Path $LogPath -Force | Out-Null

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $FileName
    $psi.Arguments = ''
    foreach ($arg in $Arguments) {
        if ($arg -match '[\s"]') { $psi.Arguments += '"' + ($arg -replace '"', '\"') + '" ' }
        else { $psi.Arguments += $arg + ' ' }
    }
    $psi.WorkingDirectory = $ProjectRoot
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.CreateNoWindow = $true
    try {
        $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
        $psi.StandardErrorEncoding = [System.Text.Encoding]::UTF8
    } catch { }

    $proc = New-Object System.Diagnostics.Process
    $proc.StartInfo = $psi
    $outId = 'ralph-out-{0}' -f [Guid]::NewGuid().ToString('N')
    $errId = 'ralph-err-{0}' -f [Guid]::NewGuid().ToString('N')
    $null = Register-ObjectEvent -InputObject $proc -EventName OutputDataReceived -SourceIdentifier $outId -Action {
        if (-not [string]::IsNullOrEmpty($EventArgs.Data)) {
            Write-Host $EventArgs.Data
            Add-Content -Path $Event.MessageData -Value $EventArgs.Data -Encoding UTF8
        }
    } -MessageData $LogPath
    $null = Register-ObjectEvent -InputObject $proc -EventName ErrorDataReceived -SourceIdentifier $errId -Action {
        if (-not [string]::IsNullOrEmpty($EventArgs.Data)) {
            Write-Host $EventArgs.Data -ForegroundColor Yellow
            Add-Content -Path $Event.MessageData -Value $EventArgs.Data -Encoding UTF8
        }
    } -MessageData $LogPath

    try {
        $null = $proc.Start()
        $proc.BeginOutputReadLine()
        $proc.BeginErrorReadLine()
        $finished = $proc.WaitForExit($TimeoutSeconds * 1000)
        if (-not $finished) {
            Write-Log "TIMEOUT: $FileName exceeded $TimeoutSeconds seconds; terminating process tree (PID $($proc.Id))."
            try { & taskkill.exe /PID $proc.Id /T /F 2>$null | Out-Null } catch { }
            try { $proc.Kill() } catch { }
            try { $proc.WaitForExit(10000) } catch { }
            return -1
        }
        return $proc.ExitCode
    } finally {
        Unregister-Event -SourceIdentifier $outId -ErrorAction SilentlyContinue
        Unregister-Event -SourceIdentifier $errId -ErrorAction SilentlyContinue
    }
}

# --- Preflight ----------------------------------------------------------------
if (-not (Test-Path $PromptFile)) {
    Write-Error "RALPH_PROMPT.md not found in $ProjectRoot. Aborting."
    exit 1
}
if (-not (Get-Command opencode -ErrorAction SilentlyContinue)) {
    Write-Error 'OpenCode CLI not found on PATH. Install it before launching the loop.'
    exit 1
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error 'git not found on PATH. Aborting.'
    exit 1
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    Write-Error 'npm.cmd not found on PATH. Aborting.'
    exit 1
}

$branch = Get-GitOutput @('rev-parse', '--abbrev-ref', 'HEAD')
if ($branch -eq 'main' -or $branch -eq 'master') {
    Write-Log "WARNING: on branch '$branch'. Iterations should run on the 'ralph' branch."
}
$modelList = (& opencode models 2>$null) -join "`n"
if ($modelList -notlike "*$Model*") {
    Write-Log "WARNING: model '$Model' not listed by 'opencode models'. Continuing; the session will report errors if unavailable."
}

# Workspace lock: prevent two loops from modifying the same workspace.
if (Test-Path $LockFile) {
    $existingPid = 0
    try { $existingPid = [int](Get-Content $LockFile -Raw).Trim() } catch { $existingPid = 0 }
    $holderAlive = $false
    if ($existingPid -gt 0) {
        try { $null = Get-Process -Id $existingPid -ErrorAction Stop; $holderAlive = $true } catch { $holderAlive = $false }
    }
    if ($holderAlive) {
        Write-Error "Another Ralph Loop instance is running (PID $existingPid, lock: $LockFile). Aborting."
        exit 1
    }
    Write-Log "Removing stale lock file (PID $existingPid not running)."
    Remove-Item -Path $LockFile -Force
}
Set-Content -Path $LockFile -Value $PID -Encoding ASCII

$deadline = (Get-Date).AddHours($MaxHours)
$attempted = 0; $succeeded = 0; $failed = 0
$consecutiveFailures = 0; $consecutiveIdle = 0
$lastFailureHint = ''
$stopReason = 'MaxIterations reached'

try {
    Write-Log "Ralph Loop starting. Model=$Model MaxHours=$MaxHours MaxIterations=$MaxIterations IterationTimeoutMinutes=$IterationTimeoutMinutes Auto=$($Auto.IsPresent) Branch=$branch"
    if ($Auto.IsPresent) {
        Write-Log 'Auto-approval enabled: OpenCode --auto will approve non-denied permissions.'
    }

    while ($attempted -lt $MaxIterations) {
        if (Test-Path $StopFile) { $stopReason = 'STOP file detected'; break }
        if ((Get-Date) -ge $deadline) { $stopReason = 'Global deadline reached'; break }

        $attempted += 1
        $iterationLog = Join-Path $LogDir ("iteration-{0:D3}-{1}.log" -f $attempted, $RunStamp)
        $verifyLog = Join-Path $LogDir ("verify-{0:D3}-{1}.log" -f $attempted, $RunStamp)
        $headBefore = Get-GitOutput @('rev-parse', 'HEAD')

        $remainingSeconds = [int]($deadline - (Get-Date)).TotalSeconds
        $thisTimeout = [Math]::Min($IterationTimeoutMinutes * 60, $remainingSeconds)
        if ($thisTimeout -lt 60) { $stopReason = 'Insufficient time before deadline'; break }

        Write-Log "=== Iteration $attempted/$MaxIterations (timeout ${thisTimeout}s) ==="
        $args = @('run', '--agent', 'build', '--model', $Model, '--archived', '--format', 'default', '--file', $PromptFile)
        if ($Auto.IsPresent) { $args += '--auto' }
        $message = "Ralph Loop iteration $attempted. Read the attached RALPH_PROMPT.md and follow it exactly. Do not modify ralph.ps1, RALPH_PROMPT.md, or opencode.json."
        if ($lastFailureHint) { $message += " $lastFailureHint" }
        $args += $message

        $exitCode = Invoke-LoggedProcess -FileName 'opencode' -Arguments $args -TimeoutSeconds $thisTimeout -LogPath $iterationLog

        if ($exitCode -ne 0) {
            $failed += 1; $consecutiveFailures += 1
            $lastFailureHint = "The previous iteration failed (exit code $exitCode). First restore a working, verifiable state (run npm run verify) before adding new features."
            Write-Log "Iteration $attempted FAILED: opencode exited with code $exitCode."
            if ($consecutiveFailures -ge $MaxConsecutiveFailures) { $stopReason = "Stopped after $MaxConsecutiveFailures consecutive failures"; break }
            continue
        }

        # Independent verification: the agent claim is not trusted.
        Write-Log "Iteration $attempted agent finished. Running independent verification (npm run verify)..."
        $verifyTimeout = [Math]::Min(300, [int]($deadline - (Get-Date)).TotalSeconds)
        if ($verifyTimeout -lt 30) { $stopReason = 'Insufficient time for verification'; break }
        $verifyCode = Invoke-LoggedProcess -FileName 'npm.cmd' -Arguments @('run', 'verify') -TimeoutSeconds $verifyTimeout -LogPath $verifyLog
        if ($verifyCode -ne 0) {
            $failed += 1; $consecutiveFailures += 1
            $lastFailureHint = 'The previous iteration FAILED independent verification (npm run verify). First restore a working, verifiable state before adding new features.'
            Write-Log "Iteration $attempted FAILED independent verification (exit code $verifyCode). Not counted as success."
            if ($consecutiveFailures -ge $MaxConsecutiveFailures) { $stopReason = "Stopped after $MaxConsecutiveFailures consecutive failures"; break }
            continue
        }
        $consecutiveFailures = 0; $lastFailureHint = ''

        # Progress detection: a new commit with at least one non-document file,
        # or uncommitted non-document changes (committed by the runner below).
        $headAfter = Get-GitOutput @('rev-parse', 'HEAD')
        $changedFiles = @()
        if ($headAfter -and $headBefore -and $headAfter -ne $headBefore) {
            $diff = Get-GitOutput @('diff', '--name-only', "$headBefore..$headAfter")
            if ($diff) { $changedFiles = $diff -split "`n" | Where-Object { $_ } }
        } else {
            $status = Get-GitOutput @('status', '--porcelain')
            if ($status) {
                $changedFiles = $status -split "`n" | ForEach-Object { $_.Substring(3).Trim() } | Where-Object { $_ }
                if ($changedFiles.Count -gt 0) {
                    Write-Log "Iteration $attempted left uncommitted changes; committing them as fallback."
                    & git add -A 2>$null | Out-Null
                    & git commit -m "ralph: iteration $attempted (uncommitted agent work)" 2>$null | Out-Null
                }
            }
        }
        $meaningful = @($changedFiles | Where-Object { $_ -notmatch '\.md$' }).Count -gt 0
        if ($meaningful) {
            $succeeded += 1; $consecutiveIdle = 0
            Write-Log "Iteration $attempted SUCCEEDED. Changed: $($changedFiles -join ', ')"
        } else {
            $consecutiveIdle += 1
            Write-Log "Iteration $attempted verified but made no meaningful (non-documentation) progress. Idle streak: $consecutiveIdle/$MaxIdleIterations"
            if ($consecutiveIdle -ge $MaxIdleIterations) { $stopReason = "Stopped after $MaxIdleIterations consecutive iterations without meaningful progress"; break }
        }
    }
} catch {
    $stopReason = "Unhandled error: $($_.Exception.Message)"
    Write-Log $stopReason
} finally {
    if (Test-Path $LockFile) {
        try { Remove-Item -Path $LockFile -Force } catch { }
    }
}

$summary = @(
    '=== Ralph Loop summary ==='
    "Start: $((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))  (run stamp $RunStamp)"
    "Stop reason: $stopReason"
    "Iterations attempted: $attempted"
    "Successful (verified, meaningful progress): $succeeded"
    "Failed: $failed"
    "Model: $Model"
    "Logs: $LogDir"
)
foreach ($line in $summary) { Write-Log $line }
Set-Content -Path (Join-Path $LogDir ("summary-{0}.txt" -f $RunStamp)) -Value ($summary -join "`r`n") -Encoding UTF8
if ($stopReason -like 'Unhandled error*') { exit 1 }
exit 0

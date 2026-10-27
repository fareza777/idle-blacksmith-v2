# Builds the signed Play Store bundle (Builds\Android\Anvilora-<version>-<code>.aab) with Unity batchmode.
# Signing secrets are read from a properties file kept OUTSIDE the repository and passed to Unity through
# environment variables of this process only; nothing is written to the project or the log.
param(
    [string]$KeystoreProperties = 'D:\Keystores\anvilora-keystore.properties',
    [string]$UnityVersion = '6000.3.20f1',
    [string]$LogFile = ''
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$project = Join-Path $root 'Game'
if (-not $LogFile) { $LogFile = Join-Path $root 'QA\android-release-build.log' }
$unity = "C:\Program Files\Unity\Hub\Editor\$UnityVersion\Editor\Unity.exe"
$props = @{}
Get-Content $KeystoreProperties | ForEach-Object { if ($_ -match '^\s*([^#=]+?)\s*=\s*(.*)$') { $props[$Matches[1]] = $Matches[2] } }
$env:ANVILORA_KEYSTORE_PATH = $props['keystorePath']
$env:ANVILORA_KEY_ALIAS = $props['keyAlias']
$env:ANVILORA_KEYSTORE_PASSWORD = $props['keystorePassword']
$env:ANVILORA_KEY_PASSWORD = $props['keyPassword']
New-Item -ItemType Directory -Force (Split-Path $LogFile) | Out-Null
$process = Start-Process $unity -Wait -PassThru -ArgumentList '-batchmode', '-nographics', '-quit', '-projectPath', "`"$project`"", '-buildTarget', 'Android', '-executeMethod', 'ForgeEmpire.Editor.ForgeBuild.AndroidRelease', '-logFile', "`"$LogFile`""
Remove-Item Env:ANVILORA_KEYSTORE_PATH, Env:ANVILORA_KEY_ALIAS, Env:ANVILORA_KEYSTORE_PASSWORD, Env:ANVILORA_KEY_PASSWORD
exit $process.ExitCode
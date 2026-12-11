# Builds the app, then the installer:
#   pwsh installer\build.ps1          unsigned
#   pwsh installer\build.ps1 -Sign    signed with Azure Trusted Signing (run 'az login' first)
param([switch]$Sign)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$makensis = "${env:ProgramFiles(x86)}\NSIS\makensis.exe"
if (-not (Test-Path $makensis)) { throw 'NSIS 3 is needed: https://nsis.sourceforge.io' }
$version = ([xml](Get-Content "$root\src\Ksav.csproj" -Raw)).Project.PropertyGroup.Version
& "$PSScriptRoot\art.ps1"
dotnet publish "$root\src" -c Release -o "$root\dist" -v quiet
if ($LASTEXITCODE) { throw 'The app did not build.' }
# Sign the app before packing it. NSIS signs the uninstaller and installer.
$extra = @()
if ($Sign) { & "$PSScriptRoot\sign.ps1" "$root\dist\Ksav.exe"; $extra = @('/DSIGN') }
Remove-Item "$root\dist\*.xml", "$root\src\bin", "$root\src\obj", "$root\dist\Ksav-Setup-*.exe" -Recurse -Force -ErrorAction Ignore
& $makensis /INPUTCHARSET UTF8 /V2 @extra "/DVERSION=$version" "$PSScriptRoot\ksav.nsi"
if ($LASTEXITCODE) { throw 'The installer did not build.' }
Get-ChildItem "$root\dist" | Select-Object Name, Length

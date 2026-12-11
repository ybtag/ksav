# Signs files with Azure Trusted Signing. Run 'az login' first.
# The account and profile names are saved in signing.json on first use.
param([Parameter(Mandatory)][string[]]$Files)
$ErrorActionPreference = 'Stop'
$az = (Get-Command az -ErrorAction Ignore).Source
if (Test-Path "$PSScriptRoot\azure-ca.ps1") { . "$PSScriptRoot\azure-ca.ps1" }   # optional local CA bundle
if (-not $az) { throw 'Signing needs the Azure CLI.' }

function Invoke-Az {
    $out = & $az @args -o json 2>$null
    if ($LASTEXITCODE) { throw "Azure refused 'az $($args[0..2] -join ' ')'. Run 'az login' first; if you already did, your account may lack permission." }
    $out | ConvertFrom-Json
}
[void](Invoke-Az account get-access-token --resource https://codesigning.azure.net)

$settings = "$PSScriptRoot\signing.json"
if (-not (Test-Path $settings)) {
    $accounts = @(Invoke-Az trustedsigning list)
    if ($accounts.Count -ne 1) { throw "Expected one signing account, found $($accounts.Count): $($accounts.name -join ', ')" }
    $a = $accounts[0]
    $profiles = @(Invoke-Az trustedsigning certificate-profile list --account-name $a.name --resource-group $a.resourceGroup | Where-Object { $_.profileType -eq 'PublicTrust' -and $_.status -eq 'Active' })
    if ($profiles.Count -ne 1) { throw "Expected one active public certificate profile, found $($profiles.Count): $($profiles.name -join ', ')" }
    [ordered]@{
        Endpoint               = $a.accountUri
        CodeSigningAccountName = $a.name
        CertificateProfileName = $profiles[0].name
        ExcludeCredentials     = 'EnvironmentCredential', 'WorkloadIdentityCredential', 'ManagedIdentityCredential', 'SharedTokenCacheCredential', 'VisualStudioCredential', 'VisualStudioCodeCredential', 'AzurePowerShellCredential', 'AzureDeveloperCliCredential', 'InteractiveBrowserCredential'
    } | ConvertTo-Json | Set-Content $settings
}

$packages = "$HOME\.nuget\packages"
$signtool = Get-ChildItem "$packages\microsoft.windows.sdk.buildtools\*\bin\*\x64\signtool.exe" -ErrorAction Ignore | Select-Object -Last 1
$dlib = Get-ChildItem "$packages\microsoft.trusted.signing.client\*\bin\x64\Azure.CodeSigning.Dlib.dll" -ErrorAction Ignore | Select-Object -Last 1
if (-not $signtool -or -not $dlib) { throw 'Signing needs the microsoft.windows.sdk.buildtools and microsoft.trusted.signing.client NuGet packages.' }

foreach ($f in $Files) {
    foreach ($try in 1..4) {
        & $signtool.FullName sign /q /fd SHA256 /tr http://timestamp.acs.microsoft.com /td SHA256 /dlib $dlib.FullName /dmdf $settings /d Ksav $f
        if (-not $LASTEXITCODE) { break }
        Start-Sleep 5
    }
    if ($LASTEXITCODE) { throw "Could not sign $f" }
    $s = Get-AuthenticodeSignature -LiteralPath $f
    if ($s.Status -ne 'Valid') { throw "The signature on $f is not valid: $($s.StatusMessage)" }
    Write-Host "signed $(Split-Path $f -Leaf) as $($s.SignerCertificate.GetNameInfo('SimpleName', $false))"
}

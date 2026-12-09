<#
.SYNOPSIS
    Safe Google Play AAB builder & upload-key SHA1 verifier for Thinking Bridge.
    PowerShell 5.1 compatible. Never prints or commits keystore passwords.
#>
[CmdletBinding()]
param(
    [string]$ExpectedSha1 = "35:50:84:24:22:3F:F2:16:84:AD:BA:E9:7C:BD:90:1C:66:6D:02:6A"
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$AndroidDir = Join-Path $RepoRoot "android"
$KeyPropsPath = Join-Path $AndroidDir "key.properties"
$PackageJsonPath = Join-Path $RepoRoot "package.json"

function Find-Keytool {
    $cmd = Get-Command keytool -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }

    $candidates = @(
        "C:\Program Files\Eclipse Adoptium\jdk-17*\bin\keytool.exe",
        "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe",
        "C:\Program Files\Java\jdk*\bin\keytool.exe",
        "C:\Program Files\Java\jre*\bin\keytool.exe",
        "C:\Program Files\Microsoft\jdk*\bin\keytool.exe"
    )
    foreach ($pattern in $candidates) {
        $match = Get-Item $pattern -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($match) { return $match.FullName }
    }
    throw "keytool.exe not found. Install JDK 17 or Android Studio JBR and add it to PATH."
}

function ConvertFrom-SecureStringPlain([Security.SecureString]$Secure) {
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Secure)
    try {
        return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

$Keytool = Find-Keytool
$Pkg = Get-Content $PackageJsonPath -Raw | ConvertFrom-Json
$AppVersion = $Pkg.version

Write-Host "=== Thinking Bridge Play AAB Builder (v$AppVersion) ===" -ForegroundColor Cyan
Write-Host "Expected Play Upload Key SHA1: $ExpectedSha1" -ForegroundColor Yellow

$storeFile = $null
$storePassword = $null
$keyAlias = $null
$keyPassword = $null

if (Test-Path $KeyPropsPath) {
    Write-Host "Loading signing config from android/key.properties..." -ForegroundColor Green
    $props = @{}
    foreach ($line in Get-Content $KeyPropsPath) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith("#")) { continue }
        $idx = $trimmed.IndexOf("=")
        if ($idx -gt 0) {
            $k = $trimmed.Substring(0, $idx).Trim()
            $v = $trimmed.Substring($idx + 1).Trim()
            $props[$k] = $v
        }
    }
    $storeFile = $props["storeFile"]
    $storePassword = $props["storePassword"]
    $keyAlias = $props["keyAlias"]
    $keyPassword = $props["keyPassword"]
    if ($storeFile -and -not [IO.Path]::IsPathRooted($storeFile)) {
        $storeFile = (Resolve-Path (Join-Path $AndroidDir $storeFile)).Path
    }
} else {
    Write-Host "android/key.properties not found. Prompting interactively..." -ForegroundColor Yellow
    $detected = @()
    $detected += Get-ChildItem -Path $env:USERPROFILE -Include *.keystore,*.jks -File -ErrorAction SilentlyContinue
    $detected += Get-ChildItem -Path $RepoRoot -Include *.keystore,*.jks -File -ErrorAction SilentlyContinue
    $detected += Get-ChildItem -Path $AndroidDir -Include *.keystore,*.jks -File -ErrorAction SilentlyContinue
    $detected = $detected | Sort-Object FullName -Unique

    if ($detected.Count -gt 0) {
        Write-Host "Detected local keystores:" -ForegroundColor Cyan
        for ($i = 0; $i -lt $detected.Count; $i++) {
            Write-Host "  [$($i + 1)] $($detected[$i].FullName) (Modified: $($detected[$i].LastWriteTime))"
        }
    }

    $storeInput = Read-Host "Enter keystore number above OR full path to .keystore/.jks"
    if ($storeInput -match '^\d+$' -and [int]$storeInput -ge 1 -and [int]$storeInput -le $detected.Count) {
        $storeFile = $detected[[int]$storeInput - 1].FullName
    } else {
        $storeFile = $storeInput.Trim('"').Trim()
    }

    if (-not (Test-Path $storeFile)) {
        throw "Keystore file not found: $storeFile"
    }

    $keyAlias = (Read-Host "Enter key alias (e.g. thinking-english or upload)").Trim()
    $secStore = Read-Host "Enter keystore password" -AsSecureString
    $storePassword = ConvertFrom-SecureStringPlain $secStore
    $secKey = Read-Host "Enter key password (press Enter if same as keystore password)" -AsSecureString
    $keyPassword = ConvertFrom-SecureStringPlain $secKey
    if ([string]::IsNullOrEmpty($keyPassword)) {
        $keyPassword = $storePassword
    }
}

if (-not (Test-Path $storeFile)) {
    throw "Keystore file does not exist: $storeFile"
}

Write-Host "Verifying keystore SHA1 for alias '$keyAlias' in '$storeFile'..." -ForegroundColor Cyan
$listOut = & $Keytool -list -v -keystore $storeFile -alias $keyAlias -storepass $storePassword 2>&1
if ($LASTEXITCODE -ne 0) {
    throw "keytool failed to inspect keystore/alias. Check the alias and password (no secrets printed)."
}

$sha1Line = ($listOut | Select-String -Pattern "SHA1:\s*([0-9A-Fa-f:]+)" | Select-Object -First 1)
if (-not $sha1Line) {
    throw "Could not read SHA1 fingerprint from keytool output."
}
$actualSha1 = $sha1Line.Matches[0].Groups[1].Value.Trim().ToUpper()
$expectedUpper = $ExpectedSha1.Trim().ToUpper()

Write-Host "Keystore SHA1: $actualSha1" -ForegroundColor White

if ($actualSha1 -ne $expectedUpper) {
    Write-Host ""
    Write-Host "ABORTED: Keystore SHA1 mismatch!" -ForegroundColor Red
    Write-Host "  Expected: $expectedUpper" -ForegroundColor Yellow
    Write-Host "  Actual:   $actualSha1" -ForegroundColor Red
    Write-Host ""
    Write-Host "If you have another keystore (e.g. C:\Users\MSI\thinking-english.keystore), re-run this script and select it." -ForegroundColor Cyan
    Write-Host "If the original upload keystore is lost, export a new upload certificate PEM for Play Console Upload Key Reset:" -ForegroundColor Cyan
    Write-Host "  & `"$Keytool`" -export -rfc -keystore `"$storeFile`" -alias `"$keyAlias`" -file `"$env:USERPROFILE\Desktop\upload_certificate.pem`"" -ForegroundColor Gray
    Write-Host "Then upload upload_certificate.pem in Play Console -> Setup -> App integrity -> App signing -> Request upload key reset." -ForegroundColor Cyan
    exit 1
}

Write-Host "SHA1 MATCH CONFIRMED! Proceeding with Play release build..." -ForegroundColor Green

# Pass credentials via process environment variables for Gradle (never written to disk)
$env:ANDROID_KEYSTORE_PATH = $storeFile
$env:ANDROID_KEYSTORE_PASSWORD = $storePassword
$env:ANDROID_KEY_ALIAS = $keyAlias
$env:ANDROID_KEY_PASSWORD = $keyPassword

try {
    Push-Location $RepoRoot
    Write-Host "1/3 Running npm run build:play..." -ForegroundColor Cyan
    npm run build:play
    if ($LASTEXITCODE -ne 0) { throw "npm run build:play failed." }

    Write-Host "2/3 Running Gradle bundlePlayRelease..." -ForegroundColor Cyan
    Push-Location $AndroidDir
    try {
        .\gradlew.bat bundlePlayRelease
        if ($LASTEXITCODE -ne 0) { throw "gradlew bundlePlayRelease failed." }
    } finally {
        Pop-Location
    }

    $aabPath = Join-Path $AndroidDir "app\build\outputs\bundle\playRelease\app-play-release.aab"
    if (-not (Test-Path $aabPath)) {
        throw "Expected AAB not found at $aabPath"
    }

    Write-Host "3/3 Verifying generated AAB certificate SHA1..." -ForegroundColor Cyan
    $certOut = & $Keytool -printcert -jarfile $aabPath 2>&1
    if ($LASTEXITCODE -ne 0) { throw "Failed to verify AAB certificate." }
    $aabSha1Match = ($certOut | Select-String -Pattern "SHA1:\s*([0-9A-Fa-f:]+)" | Select-Object -First 1)
    $aabSha1 = if ($aabSha1Match) { $aabSha1Match.Matches[0].Groups[1].Value.Trim().ToUpper() } else { "" }

    if ($aabSha1 -ne $expectedUpper) {
        throw "Generated AAB SHA1 ($aabSha1) does not match expected Play Upload Key ($expectedUpper)!"
    }

    $destName = "ThinkingBridge-v$AppVersion-play-release.aab"
    $destPath = Join-Path ([Environment]::GetFolderPath("Desktop")) $destName
    Copy-Item -Path $aabPath -Destination $destPath -Force

    Write-Host ""
    Write-Host "SUCCESS! Verified Play AAB copied to:" -ForegroundColor Green
    Write-Host "  $destPath" -ForegroundColor White
    Write-Host "  Verified SHA1: $aabSha1" -ForegroundColor Green
} finally {
    Pop-Location
    Remove-Item Env:ANDROID_KEYSTORE_PATH -ErrorAction SilentlyContinue
    Remove-Item Env:ANDROID_KEYSTORE_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:ANDROID_KEY_ALIAS -ErrorAction SilentlyContinue
    Remove-Item Env:ANDROID_KEY_PASSWORD -ErrorAction SilentlyContinue
}

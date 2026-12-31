# Windows build. The default signing key is local to this computer.
[CmdletBinding()]
param(
    [string]$SdkRoot,
    [string]$OutputDir = (Join-Path $PSScriptRoot 'build'),
    [switch]$Unsigned,
    [switch]$PackageOnly
)
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'ShiYinBuild'
if (!$SdkRoot) {
    $SdkRoot = @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT,
        (Join-Path $env:LOCALAPPDATA 'Android\Sdk'), (Join-Path $root 'sdk')) |
        Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Container) } |
        Select-Object -First 1
}
if (!$SdkRoot) { throw 'Set ANDROID_HOME or pass -SdkRoot. See docs/BUILD.md.' }
$sdk = (Resolve-Path -LiteralPath $SdkRoot).Path
$bt = Join-Path $sdk 'build-tools\36.0.0'
$android = Join-Path $sdk 'platforms\android-36\android.jar'
# Also support Google's standalone Windows SDK archive layout.
if (!(Test-Path -LiteralPath "$bt\aapt2.exe")) { $bt = Join-Path $sdk 'build-tools_r36_windows\android-16' }
if (!(Test-Path -LiteralPath $android)) { $android = Join-Path $sdk 'platform-36_r02\android-36\android.jar' }
if ($env:JAVA_HOME) { $java = Join-Path $env:JAVA_HOME 'bin' }
else { $java = Split-Path (Get-Command javac.exe -ErrorAction Stop).Source -Parent }
Get-Command node.exe -ErrorAction Stop | Out-Null
foreach ($file in @($android,"$bt\aapt2.exe","$bt\aapt.exe","$bt\zipalign.exe","$bt\lib\d8.jar","$bt\lib\apksigner.jar",
    "$bt\core-lambda-stubs.jar","$java\javac.exe","$java\jar.exe","$java\java.exe","$java\keytool.exe")) {
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) {throw "Missing build tool: $file. See docs/BUILD.md."}
}
$manifest = [xml](Get-Content -LiteralPath "$PSScriptRoot\AndroidManifest.xml" -Encoding UTF8 -Raw)
$version = $manifest.manifest.GetAttribute('versionName','http://schemas.android.com/apk/res/android')
if ($version -notmatch '^[0-9A-Za-z][0-9A-Za-z._-]*$') { throw 'Invalid versionName' }
$OutputDir = [IO.Path]::GetFullPath($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputDir))
$suffix = if ($Unsigned) { 'unsigned' } else { 'local' }
$dest = Join-Path $OutputDir "Shiyin-$version-$suffix.apk"
$id = [guid]::NewGuid().ToString('N')
$work = Join-Path $OutputDir "work-$id"
$assets = Join-Path $work 'assets'
$classes = Join-Path $work 'classes'
$keys = Join-Path $root 'local-signing'
$key = Join-Path $keys 'local.p12'
function Invoke-CheckedBuildStep($ToolPath) {
    & $ToolPath @args
    if ($LASTEXITCODE -ne 0) { throw "Build step failed ($LASTEXITCODE): $ToolPath" }
}
New-Item -ItemType Directory -Force -Path $work,$classes,$assets | Out-Null
Invoke-CheckedBuildStep 'node' "$PSScriptRoot\prepare.cjs" $assets
$actual = @(Get-ChildItem -LiteralPath $assets -Recurse -File | ForEach-Object { $_.FullName.Substring($assets.Length+1) })
$allowed = @('player.js','index.html','Lucide-LICENSE.txt',
    'account-accounts.html','account-transport.js','account-folia-accounts.js','account-session.js',
    'account-AGPL-3.0.txt','account-qrcode-LICENSE.txt','account-dijkstra-LICENSE.txt',
    'account-crypto-LICENSE.txt','account-NOTICE.txt')
if (Compare-Object $allowed $actual) {throw 'Unexpected app assets'}
if (!$PackageOnly) { Invoke-CheckedBuildStep 'node' --check "$assets\player.js" }
Invoke-CheckedBuildStep "$bt\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$work\res.zip"
Invoke-CheckedBuildStep "$bt\aapt2.exe" link -o "$work\base.apk" -I $android --manifest "$PSScriptRoot\AndroidManifest.xml" -A $assets --java $classes "$work\res.zip"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[System.IO.Compression.ZipFile]::OpenRead("$work\base.apk")
try {
    foreach($name in $allowed) {
        $entry=$archive.GetEntry("assets/$name")
        if(!$entry -or $entry.Length -le 0) { throw "Missing Android asset: $name" }
    }
} finally { $archive.Dispose() }
$sources = Get-ChildItem -LiteralPath "$PSScriptRoot\src" -Filter "*.java" -File | Select-Object -ExpandProperty FullName
$sources += Get-ChildItem -LiteralPath $classes -Recurse -Filter "R.java" -File | Select-Object -ExpandProperty FullName
Invoke-CheckedBuildStep "$java\javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$android;$bt\core-lambda-stubs.jar" -d $classes $sources
Invoke-CheckedBuildStep "$java\jar.exe" cf "$work\code.jar" -C $classes .
Invoke-CheckedBuildStep "$java\java.exe" -cp "$bt\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $android --output $work "$work\code.jar"
Push-Location $work
try {
    Invoke-CheckedBuildStep "$bt\aapt.exe" add base.apk classes.dex
    Invoke-CheckedBuildStep "$bt\zipalign.exe" -f -p 4 base.apk aligned.apk
    if ($Unsigned) {
        Copy-Item -LiteralPath "$work\aligned.apk" -Destination $dest -Force
        Get-Item -LiteralPath $dest | Select-Object FullName,Length
        return
    }
    # Never select a release key implicitly when building a public checkout.
    New-Item -ItemType Directory -Force -Path $keys | Out-Null
    $protected=Join-Path $keys 'local.pass'
    if ((Test-Path -LiteralPath $protected) -and !(Test-Path -LiteralPath $key)) {
        throw 'The local signing key is missing. Restore the matching key and password.'
    }
    if(!(Test-Path -LiteralPath $protected)) {
        if(Test-Path -LiteralPath $key){throw "Signing password is missing. Restore the matching credentials."}
        $bytes=New-Object byte[] 32
        $generator=[Security.Cryptography.RandomNumberGenerator]::Create()
        try{$generator.GetBytes($bytes)}finally{$generator.Dispose()}
        $secret=ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force
        ConvertFrom-SecureString $secret | Set-Content -LiteralPath $protected -Encoding ascii -NoNewline
    }
    $secret=ConvertTo-SecureString (Get-Content -LiteralPath $protected -Raw)
    $previousPassword=$env:SHIYIN_LOCAL_STORE_PASS
    $env:SHIYIN_LOCAL_STORE_PASS=[System.Net.NetworkCredential]::new('',$secret).Password
    try {
        if(!(Test-Path -LiteralPath $key)) {
            Invoke-CheckedBuildStep "$java\keytool.exe" -genkeypair -alias shiyin-local -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Shiyin Local Build" -storetype PKCS12 -keystore $key '-storepass:env' SHIYIN_LOCAL_STORE_PASS
        }
        Invoke-CheckedBuildStep "$java\java.exe" -jar "$bt\lib\apksigner.jar" sign --ks $key --ks-key-alias shiyin-local --ks-pass env:SHIYIN_LOCAL_STORE_PASS --v4-signing-enabled false --out signed.apk aligned.apk
    } finally {
        $env:SHIYIN_LOCAL_STORE_PASS=$previousPassword
        $secret.Dispose()
    }
    if (!$PackageOnly) {
        Invoke-CheckedBuildStep "$java\java.exe" -jar "$bt\lib\apksigner.jar" verify --verbose signed.apk
        Invoke-CheckedBuildStep "$bt\zipalign.exe" -c -p 4 signed.apk
    }
    Copy-Item -LiteralPath "$work\signed.apk" -Destination $dest -Force
    Get-Item -LiteralPath $dest | Select-Object FullName,Length
} finally { Pop-Location }

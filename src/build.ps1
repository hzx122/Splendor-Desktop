$ErrorActionPreference='Stop'
$csc="C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /platform:x64 /out:desktop/Table.exe /r:desktop/Microsoft.Web.WebView2.WinForms.dll /r:desktop/Microsoft.Web.WebView2.Core.dll table.cs
if($LASTEXITCODE){throw 'build'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip="$pwd\payload-$([Guid]::NewGuid()).zip"
[IO.Compression.ZipFile]::CreateFromDirectory("$pwd\desktop",$zip)
& $csc /nologo /target:winexe /platform:x64 /out:../outputs/璀璨宝石桌面版.exe /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "/resource:$zip,payload" bootstrap.cs
if($LASTEXITCODE){throw 'pack'}


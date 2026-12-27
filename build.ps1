# Zips the extension with only the files needed at runtime.
# Usage: ./build.ps1 [-Output path/to/file.zip]
param([string]$Output = "$PSScriptRoot/follow_status_for_twitch.zip")

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem

$files = @(
	"manifest.json"
	"background.js"
	"config.js"
	"popup.html"
	"popup.css"
	"popup.js"
	"icons/icon-16.png"
	"icons/icon-32.png"
	"icons/icon-48.png"
	"icons/icon-128.png"
)

$missing = $files | Where-Object { -not (Test-Path -LiteralPath "$PSScriptRoot/$_") }
if ($missing) { throw "Missing files: $($missing -join ', ')" }

if ((Get-Content -Raw -LiteralPath "$PSScriptRoot/config.js") -match "your_client_id_here") {
	throw "config.js still contains the placeholder CLIENT_ID"
}

$Output = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Output)
if (Test-Path -LiteralPath $Output) { Remove-Item -LiteralPath $Output }

$zip = [IO.Compression.ZipFile]::Open($Output, "Create")
try {
	foreach ($file in $files) {
		[void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$PSScriptRoot/$file", $file)
	}
} finally {
	$zip.Dispose()
}

Write-Host "Created $Output ($($files.Count) files)"

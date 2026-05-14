# FocusFlow Auto-Start Setup Script for Windows

Write-Host "=== FocusFlow Auto-Start Setup ===" -ForegroundColor Cyan
Write-Host ""

$appPath = $PSScriptRoot
$vbsScript = Join-Path $appPath "start-focusflow.vbs"
$startupFolder = [Environment]::GetFolderPath('Startup')
$shortcutPath = Join-Path $startupFolder "FocusFlow.lnk"

Write-Host "App Path: $appPath" -ForegroundColor Yellow
Write-Host "Startup Folder: $startupFolder" -ForegroundColor Yellow
Write-Host ""

# Create shortcut in Startup folder
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($shortcutPath)
$Shortcut.TargetPath = $vbsScript
$Shortcut.WorkingDirectory = $appPath
$Shortcut.Description = "FocusFlow Productivity App"
$Shortcut.Save()

Write-Host "✅ Auto-start configured successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "FocusFlow will now start automatically when Windows starts." -ForegroundColor Green
Write-Host ""
Write-Host "To disable auto-start:" -ForegroundColor Yellow
Write-Host "1. Press Win+R" -ForegroundColor White
Write-Host "2. Type: shell:startup" -ForegroundColor White
Write-Host "3. Delete the 'FocusFlow' shortcut" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

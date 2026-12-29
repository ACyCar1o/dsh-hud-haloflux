# Keep the existing startup entry. Never reload all monitors on unlock.
& (Join-Path $PSScriptRoot 'fix-wallpaper-screen.ps1') -Watch

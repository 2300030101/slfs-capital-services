$date = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$source = Get-Location
$destination = "../slfs-capital-services-lms-backup-$date"

Write-Host "Creating backup at $destination..."
Copy-Item -Path $source -Destination $destination -Recurse -Exclude "node_modules",".git",".vs"
Write-Host "Backup complete! To restore, simply rename this folder back to the original name."

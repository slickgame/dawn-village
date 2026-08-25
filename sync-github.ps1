param(
    [string]$Message = "Sync local game changes"
)

$ErrorActionPreference = "Stop"

# Always run from the repository root, even if invoked from another directory.
$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $repoRoot

if (-not (Test-Path ".git")) {
    throw "This script must live in the root of the Dawn Village Git repository."
}

$branch = (git branch --show-current).Trim()
if (-not $branch) {
    throw "Cannot sync while Git is in a detached HEAD state."
}

Write-Host "Dawn Village GitHub Sync" -ForegroundColor Cyan
Write-Host "Branch: $branch" -ForegroundColor DarkGray

# Stage the whole project. .gitignore and Git LFS rules decide what is actually tracked.
git add -A
if ($LASTEXITCODE -ne 0) { throw "git add failed." }

# Commit only when something is staged.
git diff --cached --quiet
if ($LASTEXITCODE -eq 1) {
    git commit -m $Message
    if ($LASTEXITCODE -ne 0) { throw "git commit failed." }
    Write-Host "Committed local changes." -ForegroundColor Green
}
elseif ($LASTEXITCODE -ne 0) {
    throw "Unable to inspect staged Git changes."
}
else {
    Write-Host "No local changes to commit." -ForegroundColor DarkGray
}

# Pull after the local checkpoint so changes made through GitHub/ChatGPT can be
# replayed safely underneath the user's local commit before pushing.
git pull --rebase
if ($LASTEXITCODE -ne 0) {
    throw "git pull --rebase failed. Resolve the reported conflict, then rerun this script."
}

# Push the current branch (including any Git LFS objects referenced by it).
git push
if ($LASTEXITCODE -ne 0) { throw "git push failed." }

Write-Host "`nSync complete." -ForegroundColor Green
git status --short --branch

# Link the skills and rules in this repo into Cursor (default) and/or Claude Code, on Windows.
#   .\setup.ps1            Cursor:      ~\.cursor\skills, ~\.cursor\rules
#   .\setup.ps1 -Claude    Claude Code: ~\.claude\skills
#   .\setup.ps1 -All       both
# Skill folders are linked with directory junctions (no admin rights needed), so `git pull` updates them.
# Rule files are copied, because file symlinks need admin rights or Developer Mode on Windows: re-run after `git pull`.
param([switch]$Claude, [switch]$All)
$ErrorActionPreference = 'Stop'
$repo = $PSScriptRoot

function Link-Skills($dest) {
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  Get-ChildItem -Directory (Join-Path $repo 'skills') | Where-Object { Test-Path (Join-Path $_.FullName 'SKILL.md') } | ForEach-Object {
    $link = Join-Path $dest $_.Name
    if (Test-Path $link) { (Get-Item $link).Delete() }
    New-Item -ItemType Junction -Path $link -Target $_.FullName | Out-Null
    Write-Host "linked skill  $($_.Name) -> $link"
  }
}

function Copy-Rules($dest) {
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  Get-ChildItem (Join-Path $repo 'rules') -Filter *.mdc | ForEach-Object {
    Copy-Item $_.FullName -Destination $dest -Force
    Write-Host "copied rule   $($_.Name) -> $dest"
  }
}

$cursor = -not $Claude -or $All
if ($cursor) { Link-Skills (Join-Path $HOME '.cursor\skills'); Copy-Rules (Join-Path $HOME '.cursor\rules') }
if ($Claude -or $All) { Link-Skills (Join-Path $HOME '.claude\skills') }

Write-Host ""
Write-Host "Done. Restart Cursor (or start a new Claude Code session) to pick up the skills."

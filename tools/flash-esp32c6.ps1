# SPDX-License-Identifier: GPL-3.0-only
<#
.SYNOPSIS
  Flash the esp32-multiband-sdr ESP32-C6 firmware artifact from Windows.

.EXAMPLE
  .\flash-esp32c6.ps1 -Port COM12

.NOTES
  Run this from an ESP-IDF PowerShell terminal where "python -m esptool" works.
  -Port must be the board's UART/flash COM port, not the Native USB data port.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^COM[0-9]+$')]
    [string]$Port,

    [string]$FirmwareDir = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'

$files = @{
    Bootloader = Join-Path $FirmwareDir 'bootloader.bin'
    Partition  = Join-Path $FirmwareDir 'partition-table.bin'
    Firmware   = Join-Path $FirmwareDir 'wifi_sdr.bin'
}

foreach ($entry in $files.GetEnumerator()) {
    if (-not (Test-Path -LiteralPath $entry.Value -PathType Leaf)) {
        throw "Required file not found ($($entry.Key)): $($entry.Value)"
    }
}

$python = Get-Command python -ErrorAction Stop
Write-Host "Target: ESP32-C6"
Write-Host "Serial port: $Port (UART/flash interface)"
Write-Host "Firmware: $($files.Firmware)"
Write-Host "Flash speed: 460800 baud"
Write-Host ""
Write-Warning "This writes the bootloader, partition table and application at 0x0, 0x8000 and 0x10000."

$esptoolArgs = @(
    '-m', 'esptool',
    '--chip', 'esp32c6',
    '-p', $Port,
    '-b', '460800',
    '--before', 'default-reset',
    '--after', 'hard-reset',
    'write-flash',
    '--flash-mode', 'dio',
    '--flash-size', '4MB',
    '--flash-freq', '80m',
    '0x0', $files.Bootloader,
    '0x8000', $files.Partition,
    '0x10000', $files.Firmware
)

& $python.Source @esptoolArgs
if ($LASTEXITCODE -ne 0) {
    throw "esptool failed with exit code $LASTEXITCODE"
}

Write-Host ""
Write-Host "Flash completed. Connect the board's Native USB interface for SDR data."

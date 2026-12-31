# ESP32-C6 firmware flashing (Windows)

This package contains the ESP32-C6 application built from the 351-363 MHz experimental low-band branch.

## Requirements

- An ESP32-C6 board with separate UART/flash and Native USB connections, as described in the project README.
- ESP-IDF 6.1.1 installed on Windows.
- The ESP-IDF PowerShell terminal, with `python -m esptool` available.

## Flash

1. Extract the complete firmware ZIP to a folder.
2. Connect the board's UART/flash USB interface.
3. Find its COM port in Device Manager. Use this port, not the Native USB data interface.
4. Open the ESP-IDF PowerShell terminal and change to the extracted folder.
5. Run:

   ```powershell
   .\flash-esp32c6.ps1 -Port COM12
   ```

   Replace `COM12` with the actual UART/flash COM port.

The script writes the bootloader at `0x0`, partition table at `0x8000`, and application at `0x10000`. It uses the project's ESP-IDF build settings: DIO, 80 MHz flash, 4 MB flash, 460800 baud.

## After flashing

- Connect the board's Native USB interface to the PC for SDR data.
- The host-side program in this repository uses POSIX interfaces; on Windows, use WSL2/Linux as described in the main project notes.
- Tune to **351.200 MHz** in NFM mode. The host-side DMR decoder is already included in the software.
- Use a suitable 350 MHz-band antenna and a known, authorised test signal. The board's built-in antenna is designed for 2.4 GHz and may perform poorly at 351 MHz.

## Verification status

This firmware compiled successfully with ESP-IDF 6.1.1. The host-side synthetic tests passed. No physical board was connected during the build, so **351.2 MHz over-the-air reception remains unverified**. If no signal is visible, verify the board's PLL response, antenna, gain and crystal correction before concluding that the band extension is unsupported.
